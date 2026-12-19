import type { FastifyPluginAsync } from "fastify";
import { and, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import { z } from "zod";
import { adminPasswordSchema, adminUserPatchSchema, pageQuerySchema } from "@lessiap/shared";
import { db } from "../../db/client.js";
import { authSessions, users } from "../../db/schema.js";
import { AppError, notFound, parse } from "../../lib/errors.js";
import { hashPassword } from "../../lib/auth.js";
import { audit } from "../../lib/audit.js";
import { clientIp } from "../../lib/client-ip.js";
import { sendApprovalEmail } from "../../lib/mail.js";
import { toSessionUser } from "../../lib/dto.js";

const filterSchema = pageQuerySchema.extend({
  status: z.enum(["pending", "active", "rejected", "suspended"]).optional(),
});

export const adminUsers: FastifyPluginAsync = async (app) => {
  app.get("/users", async (request) => {
    const query = parse(filterSchema, request.query);
    const pageSize = 20;
    const where = and(
      query.status ? eq(users.status, query.status) : undefined,
      query.q
        ? or(ilike(users.name, `%${query.q}%`), ilike(users.email, `%${query.q}%`), ilike(users.username, `%${query.q}%`))
        : undefined,
    );
    const [total] = await db.select({ n: count() }).from(users).where(where);
    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        username: users.username,
        role: users.role,
        status: users.status,
        school: users.school,
        xp: users.xp,
        createdAt: users.createdAt,
        lastLoginAt: users.lastLoginAt,
      })
      .from(users)
      .where(where)
      .orderBy(desc(users.createdAt))
      .limit(pageSize)
      .offset((query.page - 1) * pageSize);
    return {
      items: rows.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
        lastLoginAt: r.lastLoginAt?.toISOString() ?? null,
      })),
      page: query.page,
      pageSize,
      total: Number(total?.n ?? 0),
      totalPages: Math.max(1, Math.ceil(Number(total?.n ?? 0) / pageSize)),
    };
  });

  app.patch("/users/:id", async (request) => {
    const admin = request.user!;
    const { id } = parse(z.object({ id: z.uuid() }), request.params);
    const input = parse(adminUserPatchSchema, request.body);
    const result = await db.transaction(async (tx) => {
      // Serialize admin membership changes so two demotions cannot empty the admin team.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext('lessiap:admin-membership'))`);
      const [target] = await tx.select().from(users).where(eq(users.id, id)).limit(1);
      if (!target) throw notFound("Pengguna");
      if (target.id === admin.id && input.role && input.role !== target.role) {
        throw new AppError("SELF_ROLE", "Kamu tidak bisa mengubah peranmu sendiri.", 409);
      }
      const losingAdmin =
        target.role === "admin" &&
        ((input.role && input.role !== "admin") || (input.status && input.status !== "active"));
      if (losingAdmin) {
        const [adminCount] = await tx
          .select({ n: count() })
          .from(users)
          .where(and(eq(users.role, "admin"), eq(users.status, "active")));
        if (Number(adminCount?.n ?? 0) <= 1) {
          throw new AppError("LAST_ADMIN", "Minimal harus ada satu admin aktif.", 409);
        }
      }
      const [updated] = await tx
        .update(users)
        .set({
          ...(input.status ? { status: input.status } : {}),
          ...(input.role ? { role: input.role } : {}),
          ...(input.status === "active" ? { approvedAt: new Date(), approvedBy: admin.id } : {}),
          updatedAt: new Date(),
        })
        .where(eq(users.id, id))
        .returning();
      if (!updated) throw notFound("Pengguna");
      if (input.status && input.status !== "active") {
        await tx.delete(authSessions).where(eq(authSessions.userId, id));
      }
      return { updated, previousStatus: target.status, targetEmail: target.email };
    });
    const { updated, previousStatus, targetEmail } = result;
    if (!updated) throw notFound("Pengguna");
    if (input.status === "active" && previousStatus !== "active") {
      await sendApprovalEmail({ name: updated.name, email: updated.email });
    }
    await audit({
      actorId: admin.id,
      action: input.status ? `user.${input.status}` : "user.role",
      targetType: "user",
      targetId: id,
      metadata: { ...input, targetEmail },
      ip: clientIp(request),
    });
    return { user: toSessionUser(updated) };
  });

  app.post("/users/:id/password", async (request) => {
    const admin = request.user!;
    const { id } = parse(z.object({ id: z.uuid() }), request.params);
    const input = parse(adminPasswordSchema, request.body);
    const passwordHash = await hashPassword(input.password);
    const [updated] = await db
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning({ id: users.id, email: users.email });
    if (!updated) throw notFound("Pengguna");
    await db.delete(authSessions).where(eq(authSessions.userId, id));
    await audit({
      actorId: admin.id,
      action: "user.password_reset",
      targetType: "user",
      targetId: id,
      metadata: { email: updated.email },
      ip: clientIp(request),
    });
    return { ok: true };
  });

  app.get("/audit", async () => {
    const rows = await db.execute(sql`
      select a.id, a.action, a.target_type, a.target_id, a.metadata, a.created_at,
             u.name as actor_name
      from audit_log a
      left join users u on u.id = a.actor_id
      order by a.created_at desc
      limit 100
    `);
    return rows;
  });
};
