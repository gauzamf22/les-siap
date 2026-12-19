"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api/client";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { Alert } from "@/components/ui/section";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";

interface ChapterOption {
  id: string;
  subtest: string;
  number: number;
  title: string;
}

interface QuestionRow {
  id: string;
  chapterId: string;
  chapterTitle: string;
  subtest: string;
  type: "multiple_choice" | "short_answer";
  preview: string;
  difficulty: "easy" | "medium" | "hard";
  answerIndex: number | null;
  answerText: string | null;
  isActive: boolean;
  updatedAt: string;
}

interface Payload {
  items: QuestionRow[];
  page: number;
  total: number;
  totalPages: number;
}

export function QuestionsTable() {
  const [chapters, setChapters] = useState<ChapterOption[]>([]);
  const [rows, setRows] = useState<QuestionRow[]>([]);
  const [subtest, setSubtest] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [status, setStatus] = useState("active");
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<ChapterOption[]>("/admin/chapters").then(setChapters).catch(() => setChapters([]));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (subtest) params.set("subtest", subtest);
      if (chapterId) params.set("chapterId", chapterId);
      if (difficulty) params.set("difficulty", difficulty);
      if (status) params.set("status", status);
      if (debounced) params.set("q", debounced);
      const payload = await api.get<Payload>(`/admin/questions?${params.toString()}`);
      setRows(payload.items);
      setTotal(payload.total);
      setTotalPages(payload.totalPages);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Soal gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [chapterId, debounced, difficulty, page, status, subtest]);

  useEffect(() => {
    void load();
  }, [load]);

  async function deactivate(row: QuestionRow) {
    if (!window.confirm("Nonaktifkan soal ini? Soal tidak akan muncul di latihan baru.")) return;
    try {
      await api.del(`/admin/questions/${row.id}`);
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Soal gagal dinonaktifkan.");
    }
  }

  return (
    <div className="space-y-4">
      {error ? <Alert tone="danger">{error}</Alert> : null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Select aria-label="Subtes" value={subtest} onChange={(event) => { setSubtest(event.target.value); setChapterId(""); setPage(1); }} className="w-auto min-w-28">
            <option value="">Semua subtes</option>
            <option value="PK">PK</option>
            <option value="PM">PM</option>
            <option value="PU">PU</option>
          </Select>
          <Select aria-label="Bab" value={chapterId} onChange={(event) => { setChapterId(event.target.value); setPage(1); }} className="w-auto max-w-56">
            <option value="">Semua bab</option>
            {chapters.filter((chapter) => !subtest || chapter.subtest === subtest).map((chapter) => (
              <option key={chapter.id} value={chapter.id}>{chapter.id} · {chapter.title}</option>
            ))}
          </Select>
          <Select aria-label="Kesulitan" value={difficulty} onChange={(event) => { setDifficulty(event.target.value); setPage(1); }} className="w-auto">
            <option value="">Semua level</option>
            <option value="easy">Mudah</option>
            <option value="medium">Sedang</option>
            <option value="hard">Sulit</option>
          </Select>
          <Select aria-label="Status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="w-auto">
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
            <option value="">Semua</option>
          </Select>
        </div>
        <ButtonLink href="/dashboard/admin/soal/baru" size="sm">Tambah soal</ButtonLink>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-[0.68rem] text-ink-soft">{total} soal</p>
        <Input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Cari isi soal" className="max-w-56" aria-label="Cari soal" />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[50rem] text-left text-[0.82rem]">
            <thead className="bg-paper text-[0.6rem] uppercase tracking-[0.12em] text-ink-soft">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Soal</th>
                <th scope="col" className="px-3 py-3 font-medium">Bab</th>
                <th scope="col" className="px-3 py-3 font-medium">Tipe</th>
                <th scope="col" className="px-3 py-3 font-medium">Kunci</th>
                <th scope="col" className="px-3 py-3 font-medium">Status</th>
                <th scope="col" className="px-3 py-3 font-medium">Diubah</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center font-mono text-[0.7rem] text-ink-soft">MEMUAT</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-[0.84rem] text-ink-soft">Tidak ada soal pada filter ini.</td></tr>
              ) : rows.map((row) => (
                <tr key={row.id} className="align-top">
                  <td className="max-w-md px-4 py-3">
                    <p className="line-clamp-2 text-[0.84rem]">{row.preview}</p>
                    <p className="mt-1 font-mono text-[0.6rem] text-ink-soft">{row.id.slice(0, 8)}</p>
                  </td>
                  <td className="px-3 py-3 text-[0.76rem]">{row.chapterId}<br /><span className="text-ink-soft">{row.chapterTitle}</span></td>
                  <td className="px-3 py-3"><Badge tone={row.type === "multiple_choice" ? "brand" : "lime"}>{row.type === "multiple_choice" ? "PG" : "Isian"}</Badge></td>
                  <td className="px-3 py-3 font-mono text-[0.76rem]">{row.type === "multiple_choice" ? String.fromCharCode(65 + (row.answerIndex ?? 0)) : row.answerText}</td>
                  <td className="px-3 py-3"><span className={cn("text-[0.76rem] font-semibold", row.isActive ? "text-brand" : "text-ink-soft")}>{row.isActive ? "Aktif" : "Nonaktif"}</span></td>
                  <td className="px-3 py-3 text-[0.72rem] text-ink-soft">{formatDate(row.updatedAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Link href={`/dashboard/admin/soal/${row.id}`} className="inline-flex min-h-8 items-center rounded-full border border-line px-3 text-[0.74rem] font-semibold">Ubah</Link>
                      {row.isActive ? <Button size="sm" variant="ghost" onClick={() => void deactivate(row)}>Nonaktifkan</Button> : null}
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
    </div>
  );
}
