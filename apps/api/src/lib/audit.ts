import { db } from "../db/client.js";
import { auditLog } from "../db/schema.js";
import { safeIp } from "./client-ip.js";

export async function audit(input: {
  actorId?: string | null;
  action: string;
  targetType: string;
  targetId?: string | null;
  metadata?: Record<string, unknown>;
  ip?: string | null;
}) {
  try {
    await db.insert(auditLog).values({
      actorId: input.actorId ?? null,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId ?? null,
      metadata: input.metadata ?? {},
      ip: safeIp(input.ip),
    });
  } catch (error) {
    console.error("audit gagal", error);
  }
}
