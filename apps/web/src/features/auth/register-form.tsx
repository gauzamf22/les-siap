"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, ApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/field";
import { Alert } from "@/components/ui/section";

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    school: "",
    targetCampus: "",
    website: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setFields({});
    try {
      await api.post("/auth/register", {
        name: form.name,
        email: form.email,
        password: form.password,
        ...(form.username ? { username: form.username } : {}),
        ...(form.school ? { school: form.school } : {}),
        ...(form.targetCampus ? { targetCampus: form.targetCampus } : {}),
        website: form.website,
      });
      router.push("/menunggu");
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(caught.message);
        setFields(caught.fields ?? {});
      } else {
        setError("Pendaftaran gagal. Coba lagi.");
      }
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3.5" noValidate>
      {error ? <Alert tone="danger">{error}</Alert> : null}
      <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => update("website", event.target.value)} />
      </div>
      <FormField label="Nama lengkap" htmlFor="name" error={fields.name}>
        <Input id="name" autoComplete="name" required value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="Nama kamu" aria-invalid={Boolean(fields.name)} />
      </FormField>
      <FormField label="Email" htmlFor="email" error={fields.email} hint="Dipakai untuk masuk dan dihubungi admin.">
        <Input id="email" type="email" autoComplete="email" required value={form.email} onChange={(event) => update("email", event.target.value)} placeholder="nama@email.com" aria-invalid={Boolean(fields.email)} />
      </FormField>
      <FormField label="Username" htmlFor="username" error={fields.username} hint="Opsional. Huruf kecil, angka, titik, garis bawah.">
        <Input id="username" autoComplete="username" value={form.username} onChange={(event) => update("username", event.target.value)} placeholder="nama.kamu" aria-invalid={Boolean(fields.username)} />
      </FormField>
      <FormField label="Password" htmlFor="password" error={fields.password} hint="Minimal 10 karakter, ada huruf dan angka.">
        <Input id="password" type="password" autoComplete="new-password" required value={form.password} onChange={(event) => update("password", event.target.value)} aria-invalid={Boolean(fields.password)} />
      </FormField>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <FormField label="Sekolah" htmlFor="school" error={fields.school}>
          <Input id="school" value={form.school} onChange={(event) => update("school", event.target.value)} placeholder="SMA/SMK" aria-invalid={Boolean(fields.school)} />
        </FormField>
        <FormField label="Target kampus" htmlFor="targetCampus" error={fields.targetCampus}>
          <Input id="targetCampus" value={form.targetCampus} onChange={(event) => update("targetCampus", event.target.value)} placeholder="UGM, ITB, UI" aria-invalid={Boolean(fields.targetCampus)} />
        </FormField>
      </div>
      <Button type="submit" size="lg" className="w-full" loading={busy}>
        {busy ? "Mendaftar" : "Daftar akun"}
      </Button>
      <p className="text-[0.76rem] leading-relaxed text-ink-soft">
        Setelah daftar, akun menunggu persetujuan admin. Kami kirim email begitu akun aktif, dan kamu bisa memantau status di halaman menunggu.
      </p>
      <p className="text-center text-[0.86rem] text-ink-soft">
        Sudah punya akun?{" "}
        <Link href="/masuk" className="font-semibold text-brand-deep underline underline-offset-4">Masuk</Link>
      </p>
    </form>
  );
}
