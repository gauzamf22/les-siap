import type { FastifyPluginAsync } from "fastify";
import { asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import {
  announcementInputSchema,
  classInputSchema,
  packageInputSchema,
  testimonialInputSchema,
} from "@lessiap/shared";
import { db } from "../../db/client.js";
import { announcements, classSessions, packages, testimonials } from "../../db/schema.js";
import { AppError, notFound, parse } from "../../lib/errors.js";
import { audit } from "../../lib/audit.js";
import { clientIp } from "../../lib/client-ip.js";

function dbError(error: unknown): never {
  if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
    throw new AppError("DUPLICATE", "Data dengan kode itu sudah ada.", 409);
  }
  throw error;
}

export const adminContent: FastifyPluginAsync = async (app) => {
  app.get("/packages", async () => {
    return db.select().from(packages).orderBy(asc(packages.sortOrder), asc(packages.priceIdr));
  });

  app.post("/packages", async (request, reply) => {
    const admin = request.user!;
    const input = parse(packageInputSchema, request.body);
    try {
      const [created] = await db.insert(packages).values(input).returning();
      await audit({ actorId: admin.id, action: "package.create", targetType: "package", targetId: created?.id, ip: clientIp(request) });
      reply.code(201);
      return { id: created?.id };
    } catch (error) {
      dbError(error);
    }
  });

  app.patch("/packages/:id", async (request) => {
    const admin = request.user!;
    const { id } = parse(z.object({ id: z.uuid() }), request.params);
    const input = parse(packageInputSchema, request.body);
    try {
      const [updated] = await db
        .update(packages)
        .set({ ...input, updatedAt: new Date() })
        .where(eq(packages.id, id))
        .returning({ id: packages.id });
      if (!updated) throw notFound("Paket");
      await audit({ actorId: admin.id, action: "package.update", targetType: "package", targetId: id, ip: clientIp(request) });
      return { id: updated.id };
    } catch (error) {
      dbError(error);
    }
  });

  app.delete("/packages/:id", async (request) => {
    const admin = request.user!;
    const { id } = parse(z.object({ id: z.uuid() }), request.params);
    const [updated] = await db
      .update(packages)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(packages.id, id))
      .returning({ id: packages.id });
    if (!updated) throw notFound("Paket");
    await audit({ actorId: admin.id, action: "package.archive", targetType: "package", targetId: id, ip: clientIp(request) });
    return { ok: true };
  });

  app.get("/classes", async () => {
    return db.select().from(classSessions).orderBy(desc(classSessions.startsAt));
  });

  app.post("/classes", async (request, reply) => {
    const admin = request.user!;
    const input = parse(classInputSchema, request.body);
    const [created] = await db
      .insert(classSessions)
      .values({
        title: input.title,
        mode: input.mode,
        startsAt: new Date(input.startsAt),
        durationMinutes: input.durationMinutes,
        location: input.location ?? null,
        meetingUrl: input.meetingUrl ?? null,
        capacity: input.capacity,
        isPublished: input.isPublished,
      })
      .returning();
    await audit({ actorId: admin.id, action: "class.create", targetType: "class", targetId: created?.id, ip: clientIp(request) });
    reply.code(201);
    return { id: created?.id };
  });

  app.patch("/classes/:id", async (request) => {
    const admin = request.user!;
    const { id } = parse(z.object({ id: z.uuid() }), request.params);
    const input = parse(classInputSchema, request.body);
    const [updated] = await db
      .update(classSessions)
      .set({
        title: input.title,
        mode: input.mode,
        startsAt: new Date(input.startsAt),
        durationMinutes: input.durationMinutes,
        location: input.location ?? null,
        meetingUrl: input.meetingUrl ?? null,
        capacity: input.capacity,
        isPublished: input.isPublished,
        updatedAt: new Date(),
      })
      .where(eq(classSessions.id, id))
      .returning({ id: classSessions.id });
    if (!updated) throw notFound("Kelas");
    await audit({ actorId: admin.id, action: "class.update", targetType: "class", targetId: id, ip: clientIp(request) });
    return { id: updated.id };
  });

  app.delete("/classes/:id", async (request) => {
    const admin = request.user!;
    const { id } = parse(z.object({ id: z.uuid() }), request.params);
    const deleted = await db.delete(classSessions).where(eq(classSessions.id, id)).returning({ id: classSessions.id });
    if (!deleted.length) throw notFound("Kelas");
    await audit({ actorId: admin.id, action: "class.delete", targetType: "class", targetId: id, ip: clientIp(request) });
    return { ok: true };
  });

  app.get("/testimonials", async () => {
    return db.select().from(testimonials).orderBy(asc(testimonials.sortOrder));
  });

  app.post("/testimonials", async (request, reply) => {
    const admin = request.user!;
    const input = parse(testimonialInputSchema, request.body);
    const [created] = await db.insert(testimonials).values(input).returning();
    await audit({ actorId: admin.id, action: "testimonial.create", targetType: "testimonial", targetId: created?.id, ip: clientIp(request) });
    reply.code(201);
    return { id: created?.id };
  });

  app.patch("/testimonials/:id", async (request) => {
    const admin = request.user!;
    const { id } = parse(z.object({ id: z.uuid() }), request.params);
    const input = parse(testimonialInputSchema, request.body);
    const [updated] = await db
      .update(testimonials)
      .set(input)
      .where(eq(testimonials.id, id))
      .returning({ id: testimonials.id });
    if (!updated) throw notFound("Testimoni");
    await audit({ actorId: admin.id, action: "testimonial.update", targetType: "testimonial", targetId: id, ip: clientIp(request) });
    return { id: updated.id };
  });

  app.delete("/testimonials/:id", async (request) => {
    const admin = request.user!;
    const { id } = parse(z.object({ id: z.uuid() }), request.params);
    const deleted = await db.delete(testimonials).where(eq(testimonials.id, id)).returning({ id: testimonials.id });
    if (!deleted.length) throw notFound("Testimoni");
    await audit({ actorId: admin.id, action: "testimonial.delete", targetType: "testimonial", targetId: id, ip: clientIp(request) });
    return { ok: true };
  });

  app.get("/announcements", async () => {
    return db.select().from(announcements).orderBy(desc(announcements.createdAt));
  });

  app.post("/announcements", async (request, reply) => {
    const admin = request.user!;
    const input = parse(announcementInputSchema, request.body);
    const [created] = await db
      .insert(announcements)
      .values({ ...input, createdBy: admin.id, publishedAt: new Date() })
      .returning();
    await audit({ actorId: admin.id, action: "announcement.create", targetType: "announcement", targetId: created?.id, ip: clientIp(request) });
    reply.code(201);
    return { id: created?.id };
  });

  app.patch("/announcements/:id", async (request) => {
    const admin = request.user!;
    const { id } = parse(z.object({ id: z.uuid() }), request.params);
    const input = parse(announcementInputSchema, request.body);
    const [updated] = await db
      .update(announcements)
      .set(input)
      .where(eq(announcements.id, id))
      .returning({ id: announcements.id });
    if (!updated) throw notFound("Pengumuman");
    await audit({ actorId: admin.id, action: "announcement.update", targetType: "announcement", targetId: id, ip: clientIp(request) });
    return { id: updated.id };
  });

  app.delete("/announcements/:id", async (request) => {
    const admin = request.user!;
    const { id } = parse(z.object({ id: z.uuid() }), request.params);
    const deleted = await db.delete(announcements).where(eq(announcements.id, id)).returning({ id: announcements.id });
    if (!deleted.length) throw notFound("Pengumuman");
    await audit({ actorId: admin.id, action: "announcement.delete", targetType: "announcement", targetId: id, ip: clientIp(request) });
    return { ok: true };
  });
};
