"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Alert } from "@/components/ui/section";
import { formatNumber } from "@/lib/format";

interface ProgressRow {
  id: string;
  name: string;
  email: string;
  status: string;
  packageName: string | null;
  lastActiveAt: string | null;
  streak: number;
  attempts: number;
  accuracy: number;
  accuracyPk: number;
  accuracyPm: number;
  accuracyPu: number;
  xp: number;
}

interface Payload {
  items: ProgressRow[];
  page: number;
  total: number;
  totalPages: number;
}

export function ProgressTable() {
  const [rows, setRows] = useState<ProgressRow[]>([]);
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (debounced) params.set("q", debounced);
      const payload = await api.get<Payload>(`/admin/progress?${params.toString()}`);
      setRows(payload.items);
      setTotal(payload.total);
      setTotalPages(payload.totalPages);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Progres gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [debounced, page]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-4">
      {error ? <Alert tone="danger">{error}</Alert> : null}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[0.68rem] text-ink-soft">{total} siswa</p>
        <div className="w-full sm:w-72">
          <label htmlFor="cari-progres" className="sr-only">Cari siswa</label>
          <Input id="cari-progres" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Cari nama atau email" />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[64rem] text-left text-[0.82rem]">
            <thead className="bg-paper text-[0.6rem] uppercase tracking-[0.12em] text-ink-soft">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Siswa</th>
                <th scope="col" className="px-3 py-3 font-medium">Paket</th>
                <th scope="col" className="px-3 py-3 font-medium">Status</th>
                <th scope="col" className="px-3 py-3 font-medium">Latihan</th>
                <th scope="col" className="px-3 py-3 font-medium">Akurasi</th>
                <th scope="col" className="px-3 py-3 font-medium">PK</th>
                <th scope="col" className="px-3 py-3 font-medium">PM</th>
                <th scope="col" className="px-3 py-3 font-medium">PU</th>
                <th scope="col" className="px-3 py-3 font-medium">Streak</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr><td colSpan={10} className="px-4 py-8 text-center font-mono text-[0.7rem] text-ink-soft">MEMUAT</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={10} className="px-4 py-8 text-center text-[0.84rem] text-ink-soft">Belum ada siswa.</td></tr>
              ) : rows.map((row) => (
                <tr key={row.id} className="hover:bg-lime/10">
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/admin/progres/${row.id}`} className="font-medium hover:underline">{row.name}</Link>
                    <p className="text-[0.7rem] text-ink-soft">{row.email}</p>
                  </td>
                  <td className="px-3 py-3 text-[0.76rem]">{row.packageName ?? "—"}</td>
                  <td className="px-3 py-3"><Badge tone={row.status === "active" ? "lime" : "muted"}>{row.status}</Badge></td>
                  <td className="px-3 py-3 font-mono">{row.attempts}</td>
                  <td className="px-3 py-3 font-mono">{row.accuracy}%</td>
                  <td className="px-3 py-3 font-mono">{row.accuracyPk}%</td>
                  <td className="px-3 py-3 font-mono">{row.accuracyPm}%</td>
                  <td className="px-3 py-3 font-mono">{row.accuracyPu}%</td>
                  <td className="px-3 py-3">{row.streak} hari</td>
                  <td className="px-4 py-3 text-right font-mono">{formatNumber(row.xp)}</td>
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
    </div>
  );
}
