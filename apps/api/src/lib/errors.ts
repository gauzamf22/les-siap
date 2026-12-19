import type { ZodType } from "zod";

export class AppError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly statusCode = 400,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const notFound = (what = "Data") => new AppError("NOT_FOUND", `${what} tidak ditemukan.`, 404);
export const forbidden = (message = "Kamu tidak punya akses.") => new AppError("FORBIDDEN", message, 403);
export const unauthorized = (message = "Silakan masuk dulu.") => new AppError("UNAUTHORIZED", message, 401);
export const conflict = (code: string, message: string) => new AppError(code, message, 409);

export function parse<T>(schema: ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".") || "_";
    fields[key] ??= issue.message;
  }
  throw new AppError("VALIDATION", "Ada isian yang perlu diperbaiki.", 422, fields);
}
