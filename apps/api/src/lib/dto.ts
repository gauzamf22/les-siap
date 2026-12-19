import type { User } from "../db/schema.js";
import type { SessionUser } from "@lessiap/shared";

export function toSessionUser(user: User): SessionUser {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    name: user.name,
    role: user.role,
    status: user.status,
    showInLeaderboard: user.showInLeaderboard,
    avatarUrl: user.avatarUrl,
    school: user.school,
    grade: user.grade,
    targetCampus: user.targetCampus,
    targetMajor: user.targetMajor,
    phone: user.phone,
    xp: user.xp,
  };
}
