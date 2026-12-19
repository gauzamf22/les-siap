import { cache } from "react";
import { cookies } from "next/headers";
import type { SessionUser } from "@lessiap/shared";

const API = (process.env.API_INTERNAL_URL ?? "http://localhost:3001").replace(/\/+$/, "");

export async function serverApi<T>(path: string): Promise<T | null> {
  const jar = await cookies();
  const cookie = jar.toString();
  try {
    const response = await fetch(`${API}/api${path}`, {
      headers: cookie ? { cookie } : {},
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function serverPublic<T>(path: string, revalidate = 60): Promise<T | null> {
  try {
    const response = await fetch(`${API}/api${path}`, {
      next: { revalidate },
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export interface MePayload {
  user: SessionUser;
  enrollment: {
    id: string;
    status: string;
    startedAt: string;
    expiresAt: string | null;
    sessionsUsed: number;
    packageName: string;
    sessionsPerMonth: number;
    minutesPerSession: number;
  } | null;
  announcements: Array<{ id: string; title: string; body: string; publishedAt: string | null }>;
}

export const currentUser = cache(async (): Promise<MePayload | null> => serverApi<MePayload>("/auth/me"));
