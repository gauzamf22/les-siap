"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { SessionUser } from "@lessiap/shared";
import { api, ApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/field";
import { Alert } from "@/components/ui/section";

interface LoginResponse {
  user: SessionUser;
  status: string;
}

export function LoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setFields({});
    try {
      const result = await api.post<LoginResponse>("/auth/login", { identifier, password });
      router.push(result.status === "active" ? "/dashboard" : "/menunggu");
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(caught.message);
        setFields(caught.fields ?? {});
      } else {
        setError("Tidak bisa masuk. Coba lagi.");
      }
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {error ? <Alert tone="danger">{error}</Alert> : null}
      <FormField label="Email atau username" htmlFor="identifier" error={fields.identifier}>
        <Input
          id="identifier"
          name="identifier"
          autoComplete="username"
          required
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          placeholder="fikri.siap"
          aria-invalid={Boolean(fields.identifier)}
        />
      </FormField>
      <FormField label="Password" htmlFor="password" error={fields.password}>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="pr-16"
            aria-invalid={Boolean(fields.password)}
          />
          <button
            type="button"
            onClick={() => setShow((value) => !value)}
            className="absolute inset-y-0 right-0 rounded-r-xl px-3 text-[0.74rem] font-semibold text-ink-soft hover:text-ink"
            aria-label={show ? "Sembunyikan password" : "Tampilkan password"}
          >
            {show ? "Sembunyi" : "Lihat"}
          </button>
        </div>
      </FormField>
      <Button type="submit" size="lg" className="w-full" loading={busy}>
        {busy ? "Memeriksa" : "Masuk"}
      </Button>
      <p className="text-center text-[0.86rem] text-ink-soft">
        Belum punya akun?{" "}
        <Link href="/daftar" className="font-semibold text-brand-deep underline underline-offset-4">Daftar</Link>
      </p>
    </form>
  );
}
