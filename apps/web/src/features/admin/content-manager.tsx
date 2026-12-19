"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api, ApiError } from "@/lib/api/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField, Input, Select, Textarea } from "@/components/ui/field";
import { Alert } from "@/components/ui/section";
import { formatIdr } from "@/lib/format";

type Entity = "packages" | "classes" | "testimonials" | "announcements";
type Row = Record<string, unknown>;

interface Field {
  key: string;
  label: string;
  type: "text" | "number" | "textarea" | "select" | "checkbox" | "datetime" | "list";
  options?: Array<{ value: string; label: string }>;
  hint?: string;
  required?: boolean;
  defaultValue?: unknown;
  wide?: boolean;
}

const CONFIG: Record<Entity, { endpoint: string; title: string; fields: Field[]; columns: Array<{ key: string; label: string }> }> = {
  packages: {
    endpoint: "/admin/packages",
    title: "paket",
    fields: [
      { key: "slug", label: "Slug", type: "text", required: true, hint: "Huruf kecil dan tanda hubung." },
      { key: "name", label: "Nama paket", type: "text", required: true },
      { key: "mode", label: "Mode", type: "select", options: [{ value: "online", label: "Online" }, { value: "offline", label: "Offline" }], defaultValue: "online" },
      { key: "sessionsPerMonth", label: "Sesi per bulan", type: "number", defaultValue: 4 },
      { key: "minutesPerSession", label: "Menit per sesi", type: "number", defaultValue: 90 },
      { key: "priceIdr", label: "Harga (Rp)", type: "number", defaultValue: 350000 },
      { key: "sortOrder", label: "Urutan", type: "number", defaultValue: 0 },
      { key: "description", label: "Deskripsi", type: "textarea", wide: true },
      { key: "features", label: "Fasilitas", type: "list", hint: "Pisahkan dengan koma.", wide: true, defaultValue: [] },
      { key: "isActive", label: "Tampilkan di landing", type: "checkbox", defaultValue: true },
    ],
    columns: [{ key: "name", label: "Nama" }, { key: "mode", label: "Mode" }, { key: "priceIdr", label: "Harga" }, { key: "sessionsPerMonth", label: "Sesi" }],
  },
  classes: {
    endpoint: "/admin/classes",
    title: "kelas",
    fields: [
      { key: "title", label: "Judul kelas", type: "text", required: true },
      { key: "mode", label: "Mode", type: "select", options: [{ value: "online", label: "Online" }, { value: "offline", label: "Offline" }], defaultValue: "online" },
      { key: "startsAt", label: "Mulai", type: "datetime", required: true },
      { key: "durationMinutes", label: "Durasi (menit)", type: "number", defaultValue: 90 },
      { key: "capacity", label: "Kapasitas", type: "number", defaultValue: 20 },
      { key: "location", label: "Lokasi", type: "text" },
      { key: "meetingUrl", label: "Tautan meeting", type: "text", wide: true },
      { key: "isPublished", label: "Tampilkan di jadwal", type: "checkbox", defaultValue: true },
    ],
    columns: [{ key: "title", label: "Kelas" }, { key: "mode", label: "Mode" }, { key: "startsAt", label: "Mulai" }, { key: "durationMinutes", label: "Menit" }],
  },
  testimonials: {
    endpoint: "/admin/testimonials",
    title: "testimoni",
    fields: [
      { key: "name", label: "Nama", type: "text", required: true },
      { key: "campus", label: "Kampus", type: "text", required: true },
      { key: "program", label: "Program", type: "text" },
      { key: "quote", label: "Kutipan", type: "textarea", required: true, wide: true },
      { key: "imageUrl", label: "URL foto", type: "text", hint: "Kosongkan untuk inisial." },
      { key: "year", label: "Tahun", type: "number", defaultValue: 2026 },
      { key: "sortOrder", label: "Urutan", type: "number", defaultValue: 0 },
      { key: "isPublished", label: "Tampilkan di landing", type: "checkbox", defaultValue: true },
    ],
    columns: [{ key: "name", label: "Nama" }, { key: "campus", label: "Kampus" }, { key: "program", label: "Program" }, { key: "year", label: "Tahun" }],
  },
  announcements: {
    endpoint: "/admin/announcements",
    title: "pengumuman",
    fields: [
      { key: "title", label: "Judul", type: "text", required: true },
      { key: "body", label: "Isi", type: "textarea", required: true, wide: true },
      { key: "audience", label: "Audiens", type: "select", options: [{ value: "students", label: "Siswa" }, { value: "admin", label: "Admin" }], defaultValue: "students" },
      { key: "isPublished", label: "Terbitkan", type: "checkbox", defaultValue: true },
    ],
    columns: [{ key: "title", label: "Judul" }, { key: "audience", label: "Audiens" }, { key: "isPublished", label: "Terbit" }],
  },
};

function blank(fields: Field[]): Row {
  return Object.fromEntries(fields.map((field) => [field.key, field.defaultValue ?? (field.type === "checkbox" ? false : field.type === "number" ? 0 : field.type === "list" ? [] : "")]));
}

function asInput(value: unknown, type: Field["type"]): string | boolean | number {
  if (type === "checkbox") return Boolean(value);
  if (type === "list") return Array.isArray(value) ? value.join(", ") : "";
  if (type === "datetime" && typeof value === "string" && value) {
    const date = new Date(value);
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 16);
  }
  if (type === "number") return Number(value ?? 0);
  return String(value ?? "");
}

export function ContentManager({ entity }: { entity: Entity }) {
  const config = CONFIG[entity];
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState<Row>(() => blank(config.fields));
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get<Row[]>(config.endpoint);
      setRows(data);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Data gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [config.endpoint]);

  useEffect(() => {
    void load();
  }, [load]);

  function startCreate() {
    setEditing(null);
    setForm(blank(config.fields));
    setOpen(true);
    setError(null);
    setMessage(null);
  }

  function startEdit(row: Row) {
    setEditing(String(row.id));
    setForm(Object.fromEntries(config.fields.map((field) => [field.key, asInput(row[field.key], field.type)])));
    setOpen(true);
    setError(null);
    setMessage(null);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const body = Object.fromEntries(
        config.fields.map((field) => {
          const value = form[field.key];
          if (field.type === "number") return [field.key, Number(value ?? 0)];
          if (field.type === "checkbox") return [field.key, Boolean(value)];
          if (field.type === "list") return [field.key, String(value ?? "").split(",").map((item) => item.trim()).filter(Boolean)];
          if (field.type === "datetime") return [field.key, new Date(String(value)).toISOString()];
          return [field.key, String(value ?? "").trim()];
        }),
      );
      if (editing) await api.patch(`${config.endpoint}/${editing}`, body);
      else await api.post(config.endpoint, body);
      setOpen(false);
      setMessage(editing ? "Perubahan disimpan." : `${config.title} baru ditambahkan.`);
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Data gagal disimpan.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: Row) {
    if (!window.confirm(`Hapus ${config.title} ini?`)) return;
    setError(null);
    try {
      await api.del(`${config.endpoint}/${String(row.id)}`);
      setMessage(`${config.title} dihapus.`);
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Data gagal dihapus.");
    }
  }

  const columns = useMemo(() => config.columns, [config.columns]);

  return (
    <div className="space-y-4">
      {error ? <Alert tone="danger">{error}</Alert> : null}
      {message ? <Alert tone="success">{message}</Alert> : null}

      <div className="flex justify-end">
        <Button size="sm" onClick={startCreate}>Tambah {config.title}</Button>
      </div>

      {open ? (
        <form onSubmit={save} className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">{editing ? `Ubah ${config.title}` : `${config.title} baru`}</h2>
            <button type="button" onClick={() => setOpen(false)} className="text-[0.78rem] font-semibold text-ink-soft hover:text-ink">Tutup</button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {config.fields.map((field) => (
              <FormField key={field.key} label={field.label} htmlFor={`field-${field.key}`} hint={field.hint} className={field.wide ? "sm:col-span-2" : undefined}>
                {field.type === "textarea" || field.type === "list" ? (
                  <Textarea
                    id={`field-${field.key}`}
                    value={String(form[field.key] ?? "")}
                    onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))}
                    required={field.required}
                    className="min-h-20"
                  />
                ) : field.type === "select" ? (
                  <Select id={`field-${field.key}`} value={String(form[field.key] ?? "")} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))}>
                    {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </Select>
                ) : field.type === "checkbox" ? (
                  <label className="flex min-h-11 items-center gap-2 rounded-xl border border-line bg-paper px-3 text-[0.84rem]">
                    <input id={`field-${field.key}`} type="checkbox" checked={Boolean(form[field.key])} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.checked }))} className="size-4 accent-[#0B3D2E]" />
                    Ya
                  </label>
                ) : (
                  <Input
                    id={`field-${field.key}`}
                    type={field.type === "number" ? "number" : field.type === "datetime" ? "datetime-local" : "text"}
                    value={String(form[field.key] ?? "")}
                    onChange={(event) => setForm((current) => ({ ...current, [field.key]: field.type === "number" ? Number(event.target.value) : event.target.value }))}
                    required={field.required}
                  />
                )}
              </FormField>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <Button type="submit" loading={busy}>Simpan</Button>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Batal</Button>
          </div>
        </form>
      ) : null}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-[0.84rem]">
            <thead className="bg-paper text-[0.6rem] uppercase tracking-[0.12em] text-ink-soft">
              <tr>
                {columns.map((column) => <th key={column.key} scope="col" className="px-4 py-3 font-medium">{column.label}</th>)}
                <th scope="col" className="px-4 py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr><td colSpan={columns.length + 1} className="px-4 py-8 text-center font-mono text-[0.7rem] text-ink-soft">MEMUAT</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={columns.length + 1} className="px-4 py-8 text-center text-[0.84rem] text-ink-soft">Belum ada data.</td></tr>
              ) : rows.map((row) => (
                <tr key={String(row.id)}>
                  {columns.map((column) => (
                    <td key={column.key} className="px-4 py-3">
                      {column.key === "priceIdr" ? formatIdr(Number(row[column.key] ?? 0))
                        : column.key === "isPublished" ? <Badge tone={row[column.key] ? "lime" : "muted"}>{row[column.key] ? "Terbit" : "Draf"}</Badge>
                        : column.key === "startsAt" ? new Date(String(row[column.key])).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })
                        : String(row[column.key] ?? "—")}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Button size="sm" variant="secondary" onClick={() => startEdit(row)}>Ubah</Button>
                      <Button size="sm" variant="ghost" onClick={() => void remove(row)}>Hapus</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
