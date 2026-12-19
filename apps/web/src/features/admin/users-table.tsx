"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, FormField } from "@/components/ui/field";
import { Alert } from "@/components/ui/section";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";

interface UserRow {
  id: string;
  name: string;
  email: string;
  username: string | null;
  role: "admin" | "student";
  status: "pending" | "active" | "rejected" | "suspended";
  school: string | null;
  xp: number;
  createdAt: string;
  lastLoginAt: string | null;
}

interface UsersPayload {
  items: UserRow[];
  page: number;
  total: number;
  totalPages: number;
}

const FILTERS = [
  { id: "", label: "Semua" },
  { id: "pending", label: "Menunggu" },
  { id: "active", label: "Aktif" },
  { id: "rejected", label: "Ditolak" },
  { id: "suspended", label: "Dibekukan" },
] as const;

const STATUS_TONE = { pending: "amber", active: "lime", rejected: "danger", suspended: "muted" } as const;

export function UsersTable({ initialStatus }: { initialStatus?: string }) {
  const [rows, setRows] = useState<UserRow[]>([]);
  const [status, setStatus] = useState(initialStatus ?? "");
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);
  const [resetUser, setResetUser] = useState<UserRow | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (status) params.set("status", status);
      if (debounced) params.set("q", debounced);
      const payload = await api.get<UsersPayload>(`/admin/users?${params.toString()}`);
      setRows(payload.items);
      setTotal(payload.total);
      setTotalPages(payload.totalPages);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Data pengguna gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [debounced, page, status]);

  useEffect(() => {
    void load();
  }, [load]);

  async function patch(row: UserRow, body: Record<string, unknown>, confirmText?: string, waitMs = 0) {
    if (confirmText && !window.confirm(confirmText)) return;
    setActionId(row.id);
    setError(null);
    try {
      if (waitMs > 0) {
        const { promise, resolve } = Promise.withResolvers<void>();
        window.setTimeout(resolve, waitMs);
        await promise;
      }
      await api.patch(`/admin/users/${row.id}`, body);
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Aksi gagal.");
    } finally {
      setActionId(null);
    }
  }

  async function resetPassword() {
    if (!resetUser) return;
    if (newPassword.length < 10) {
      setError("Password minimal 10 karakter.");
      return;
    }
    setActionId(resetUser.id);
    setError(null);
    try {
      await api.post(`/admin/users/${resetUser.id}/password`, { password: newPassword });
      setResetMessage(`Password ${resetUser.email} sudah diatur ulang. Semua sesi lama keluar.`);
      setResetUser(null);
      setNewPassword("");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Reset password gagal.");
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className="space-y-4">
      {error ? <Alert tone="danger">{error}</Alert> : null}
      {resetMessage ? <Alert tone="success">{resetMessage}</Alert> : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter status">
          {FILTERS.map((filter) => (
            <button
              key={filter.id || "all"}
              type="button"
              role="tab"
              aria-selected={status === filter.id}
              onClick={() => {
                setStatus(filter.id);
                setPage(1);
              }}
              className={cn(
                "min-h-9 rounded-full border px-3.5 text-[0.78rem] font-semibold",
                status === filter.id ? "border-brand-deep bg-brand-deep text-paper" : "border-line bg-surface text-ink-soft hover:text-ink",
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div className="w-full sm:w-64">
          <label htmlFor="cari-pengguna" className="sr-only">Cari pengguna</label>
          <Input id="cari-pengguna" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Cari nama, email, username" />
        </div>
      </div>

      <p className="font-mono text-[0.68rem] text-ink-soft">{total} pengguna</p>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[52rem] text-left text-[0.84rem]">
            <thead className="bg-paper text-[0.62rem] uppercase tracking-[0.12em] text-ink-soft">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Nama</th>
                <th scope="col" className="px-3 py-3 font-medium">Verifikasi</th>
                <th scope="col" className="px-3 py-3 font-medium">Status</th>
                <th scope="col" className="px-3 py-3 font-medium">Peran</th>
                <th scope="col" className="px-3 py-3 font-medium">Daftar</th>
                <th scope="col" className="px-3 py-3 font-medium">Login</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center font-mono text-[0.7rem] text-ink-soft">MEMUAT</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-[0.84rem] text-ink-soft">Tidak ada pengguna pada filter ini.</td></tr>
              ) : rows.map((row) => (
                <tr key={row.id} className="align-top">
                  <td className="px-4 py-3">
                    <p className="font-medium">{row.name}</p>
                    <p className="text-[0.72rem] text-ink-soft">{row.email}</p>
                    {row.username ? <p className="font-mono text-[0.64rem] text-ink-soft">@{row.username}</p> : null}
                  </td>
                  <td className="px-3 py-3">
                    <label className="inline-flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={row.status === "active"}
                        disabled={actionId === row.id}
                        onChange={(event) => {
                          const next = event.target.checked;
                          void patch(
                            row,
                            { status: next ? "active" : "pending" },
                            next ? undefined : `Batalkan verifikasi ${row.name}? Akun kembali menunggu.`,
                            next ? 1500 : 0,
                          );
                        }}
                        aria-label={`Verifikasi ${row.name}`}
                        className="size-4 accent-[#0B3D2E]"
                      />
                      <span className="text-[0.76rem] text-ink-soft">{actionId === row.id ? "Memproses…" : "Terverifikasi"}</span>
                    </label>
                  </td>
                  <td className="px-3 py-3"><Badge tone={STATUS_TONE[row.status]}>{row.status}</Badge></td>
                  <td className="px-3 py-3">
                    <select
                      aria-label={`Peran ${row.name}`}
                      value={row.role}
                      disabled={actionId === row.id}
                      onChange={(event) => void patch(row, { role: event.target.value }, `Ubah peran ${row.name} menjadi ${event.target.value}?`)}
                      className="rounded-lg border border-line bg-surface px-2 py-1 text-[0.76rem]"
                    >
                      <option value="student">Siswa</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-3 py-3 text-[0.76rem]">{formatDate(row.createdAt)}</td>
                  <td className="px-3 py-3 text-[0.76rem] text-ink-soft">{row.lastLoginAt ? formatDate(row.lastLoginAt) : "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {row.status !== "rejected" ? (
                        <Button size="sm" variant="secondary" onClick={() => void patch(row, { status: "rejected" }, `Tolak pendaftaran ${row.name}?`)}>Tolak</Button>
                      ) : null}
                      {row.status === "active" ? (
                        <Button size="sm" variant="secondary" onClick={() => void patch(row, { status: "suspended" }, `Bekukan akun ${row.name}? Semua sesi akan keluar.`)}>Bekukan</Button>
                      ) : null}
                      <Button size="sm" variant="ghost" onClick={() => { setResetUser(row); setNewPassword(""); setResetMessage(null); }}>Password</Button>
                      <Link href={`/dashboard/admin/progres/${row.id}`} className="inline-flex min-h-9 items-center rounded-full px-2.5 text-[0.76rem] font-semibold text-brand-deep underline underline-offset-2">Progres</Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 ? (
        <div className="flex items-center justify-between">
          <Button size="sm" variant="secondary" disabled={page === 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Sebelumnya</Button>
          <span className="font-mono text-[0.7rem] text-ink-soft">{page} / {totalPages}</span>
          <Button size="sm" variant="secondary" disabled={page === totalPages} onClick={() => setPage((value) => Math.min(totalPages, value + 1))}>Berikutnya</Button>
        </div>
      ) : null}

      {resetUser ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/35 p-4" role="dialog" aria-modal="true" aria-label="Atur ulang password">
          <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-5 shadow-lift">
            <h2 className="font-display text-lg font-semibold">Atur ulang password</h2>
            <p className="mt-1 text-[0.8rem] text-ink-soft">{resetUser.name} · {resetUser.email}</p>
            <div className="mt-4">
              <FormField label="Password baru" htmlFor="reset-password" hint="Minimal 10 karakter, ada huruf dan angka. Tampilkan sekali ke pengguna.">
                <Input id="reset-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
              </FormField>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button size="sm" variant="secondary" onClick={() => { setResetUser(null); setNewPassword(""); }}>Batal</Button>
              <Button size="sm" onClick={() => void resetPassword()} loading={actionId === resetUser.id}>Simpan</Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
