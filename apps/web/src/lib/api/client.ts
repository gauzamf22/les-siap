export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function messageFor(status: number, fallback: string): string {
  if (status === 401) return "Sesi kamu habis. Silakan masuk lagi.";
  if (status === 403) return "Kamu tidak punya akses ke bagian ini.";
  if (status === 429) return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
  return fallback;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      credentials: "include",
      ...init,
      headers: {
        ...(init.body ? { "content-type": "application/json" } : {}),
        ...init.headers,
      },
      signal: init.signal ?? AbortSignal.timeout(15_000),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new ApiError("TIMEOUT", "Server terlalu lama merespons. Coba lagi.", 0);
    }
    throw new ApiError("NETWORK", "Tidak bisa menghubungi server. Periksa koneksimu.", 0);
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const body = payload as { error?: { code?: string; message?: string; fields?: Record<string, string> }; message?: string; code?: string } | null;
    const code = body?.error?.code ?? body?.code ?? "ERROR";
    const message = body?.error?.message ?? body?.message ?? messageFor(response.status, "Permintaan gagal.");
    throw new ApiError(code, message, response.status, body?.error?.fields);
  }
  return payload as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) => request<T>(path, { method: "PATCH", body: JSON.stringify(body) }),
  del: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};
