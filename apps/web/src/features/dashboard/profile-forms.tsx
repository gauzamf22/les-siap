"use client";

import { useState } from "react";
import type { SessionUser } from "@lessiap/shared";
import { api, ApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/field";
import { Alert } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";

export function ProfileForms({ user }: { user: SessionUser }) {
  const [form, setForm] = useState({
    name: user.name,
    school: user.school ?? "",
    grade: user.grade ?? "",
    targetCampus: user.targetCampus ?? "",
    targetMajor: user.targetMajor ?? "",
    phone: user.phone ?? "",
    showInLeaderboard: user.showInLeaderboard,
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await api.patch("/student/profile", {
        name: form.name,
        school: form.school || null,
        grade: form.grade || null,
        targetCampus: form.targetCampus || null,
        targetMajor: form.targetMajor || null,
        phone: form.phone || null,
        showInLeaderboard: form.showInLeaderboard,
      });
      setMessage("Profil tersimpan.");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Profil gagal disimpan.");
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    setPasswordError(null);
    setPasswordMessage(null);
    if (passwords.newPassword !== passwords.confirm) {
      setPasswordError("Konfirmasi password belum sama.");
      return;
    }
    setPasswordBusy(true);
    try {
      await api.post("/auth/password", {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: "", newPassword: "", confirm: "" });
      setPasswordMessage("Password diganti. Sesi lain sudah keluar.");
    } catch (caught) {
      setPasswordError(caught instanceof ApiError ? caught.message : "Password gagal diganti.");
    } finally {
      setPasswordBusy(false);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
      <form onSubmit={save} className="card space-y-4 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Data belajar</h2>
          <Badge tone="muted">{user.role === "admin" ? "Admin" : "Siswa"}</Badge>
        </div>
        {message ? <Alert tone="success">{message}</Alert> : null}
        {error ? <Alert tone="danger">{error}</Alert> : null}
        <FormField label="Nama" htmlFor="profile-name">
          <Input id="profile-name" value={form.name} onChange={(event) => update("name", event.target.value)} required />
        </FormField>
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField label="Sekolah" htmlFor="profile-school">
            <Input id="profile-school" value={form.school} onChange={(event) => update("school", event.target.value)} placeholder="SMA/SMK" />
          </FormField>
          <FormField label="Kelas" htmlFor="profile-grade">
            <Input id="profile-grade" value={form.grade} onChange={(event) => update("grade", event.target.value)} placeholder="12" />
          </FormField>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField label="Target kampus" htmlFor="profile-campus">
            <Input id="profile-campus" value={form.targetCampus} onChange={(event) => update("targetCampus", event.target.value)} placeholder="UGM" />
          </FormField>
          <FormField label="Target jurusan" htmlFor="profile-major">
            <Input id="profile-major" value={form.targetMajor} onChange={(event) => update("targetMajor", event.target.value)} placeholder="Teknik Industri" />
          </FormField>
        </div>
        <FormField label="Nomor WhatsApp" htmlFor="profile-phone" hint="Dipakai admin kalau perlu menghubungi soal jadwal.">
          <Input id="profile-phone" value={form.phone} onChange={(event) => update("phone", event.target.value)} inputMode="tel" placeholder="08xx" />
        </FormField>

        <label className="flex items-start gap-3 rounded-xl border border-line bg-paper p-3">
          <input
            type="checkbox"
            checked={form.showInLeaderboard}
            onChange={(event) => update("showInLeaderboard", event.target.checked)}
            className="mt-0.5 size-4 accent-[#0B3D2E]"
          />
          <span>
            <span className="block text-[0.86rem] font-semibold">Tampilkan nama di peringkat</span>
            <span className="mt-0.5 block text-[0.76rem] text-ink-soft">Nama depan dan inisial saja. Peringkatmu sendiri tetap terlihat.</span>
          </span>
        </label>

        <Button type="submit" loading={busy}>Simpan profil</Button>
      </form>

      <div className="space-y-4">
        <form onSubmit={changePassword} className="card space-y-3.5 p-5">
          <h2 className="font-display text-lg font-semibold">Ganti password</h2>
          {passwordMessage ? <Alert tone="success">{passwordMessage}</Alert> : null}
          {passwordError ? <Alert tone="danger">{passwordError}</Alert> : null}
          <FormField label="Password sekarang" htmlFor="current-password">
            <Input id="current-password" type="password" autoComplete="current-password" required value={passwords.currentPassword} onChange={(event) => setPasswords((current) => ({ ...current, currentPassword: event.target.value }))} />
          </FormField>
          <FormField label="Password baru" htmlFor="new-password" hint="Minimal 10 karakter, ada huruf dan angka.">
            <Input id="new-password" type="password" autoComplete="new-password" required value={passwords.newPassword} onChange={(event) => setPasswords((current) => ({ ...current, newPassword: event.target.value }))} />
          </FormField>
          <FormField label="Ulangi password baru" htmlFor="confirm-password">
            <Input id="confirm-password" type="password" autoComplete="new-password" required value={passwords.confirm} onChange={(event) => setPasswords((current) => ({ ...current, confirm: event.target.value }))} />
          </FormField>
          <Button type="submit" variant="secondary" loading={passwordBusy}>Ganti password</Button>
        </form>

        <div className="card p-5">
          <h2 className="font-display text-lg font-semibold">Akun</h2>
          <dl className="mt-3 space-y-2 text-[0.82rem]">
            <div className="flex justify-between gap-3"><dt className="text-ink-soft">Email</dt><dd className="break-all text-right font-medium">{user.email}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-ink-soft">Username</dt><dd className="text-right font-mono">{user.username ?? "—"}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-ink-soft">Status</dt><dd className="text-right font-medium capitalize">{user.status}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-ink-soft">XP</dt><dd className="text-right font-mono">{user.xp}</dd></div>
          </dl>
        </div>
      </div>
    </div>
  );
}
