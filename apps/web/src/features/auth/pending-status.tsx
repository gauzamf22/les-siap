"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { SessionUser } from "@lessiap/shared";
import { api } from "@/lib/api/client";
import { Badge } from "@/components/ui/badge";
import { KecaMascot } from "@/components/characters/keca";
import { whatsappHref } from "@/content/contact";

export function PendingStatus({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [status, setStatus] = useState(user.status);
  const [checked, setChecked] = useState<Date>(new Date());

  useEffect(() => {
    if (status === "active") return;
    let cancelled = false;
    const check = async () => {
      try {
        const me = await api.get<{ user: SessionUser }>("/auth/me");
        if (cancelled) return;
        setStatus(me.user.status);
        setChecked(new Date());
        if (me.user.status === "active") {
          window.clearInterval(timer);
          router.replace("/dashboard");
          router.refresh();
        }
      } catch {
        // Keep the page calm during transient failures.
      }
    };
    const timer = window.setInterval(() => void check(), 2_000);
    void check();
    const onVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [status, router]);

  return (
    <div className="card relative overflow-hidden p-6 sm:p-8">
      <div aria-hidden="true" className="absolute -right-6 -top-8 size-36 rounded-full bg-amber/25 blur-2xl" />
      <div className="flex items-start justify-between gap-4">
        <div>
          <Badge tone={status === "active" ? "lime" : status === "rejected" ? "danger" : "amber"}>
            {status === "active" ? "Aktif" : status === "rejected" ? "Belum disetujui" : status === "suspended" ? "Dibekukan" : "Menunggu verifikasi"}
          </Badge>
          <h2 className="mt-4 font-display text-2xl font-semibold">
            {status === "active" ? "Akunmu aktif." : status === "rejected" ? "Pendaftaran belum disetujui." : "Akunmu sedang diperiksa admin."}
          </h2>
          <p className="mt-2 max-w-md text-[0.92rem] leading-relaxed text-ink-soft">
            {status === "active"
              ? "Dashboard sudah bisa dibuka. Mulai dari latihan 12 soal atau lihat rekomendasi bab."
              : status === "rejected"
                ? "Hubungi admin Fikri untuk mengetahui alasannya atau mendaftar ulang dengan data yang benar."
                : "Kamu bisa menutup halaman ini. Status berubah otomatis dan email pemberitahuan dikirim saat admin mengaktifkan akunmu."}
          </p>
        </div>
        <KecaMascot size={104} mood={status === "active" ? "happy" : "sleepy"} />
      </div>

      <dl className="mt-6 grid gap-3 border-t border-line pt-4 text-[0.84rem] sm:grid-cols-2">
        <div><dt className="mono-label">Nama</dt><dd className="mt-1 font-medium">{user.name}</dd></div>
        <div><dt className="mono-label">Email</dt><dd className="mt-1 break-all font-medium">{user.email}</dd></div>
        <div><dt className="mono-label">Terakhir dicek</dt><dd className="mt-1 font-mono">{checked.toLocaleTimeString("id-ID")} WIB</dd></div>
        <div><dt className="mono-label">Status</dt><dd className="mt-1 font-medium capitalize">{status}</dd></div>
      </dl>

      <div className="mt-6 flex flex-wrap gap-2">
        <a
          href={whatsappHref(`Halo Kak Fikri, akun Les SIAP saya ${user.email} masih menunggu verifikasi.`)}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex min-h-11 items-center rounded-full bg-brand-deep px-5 text-[0.84rem] font-semibold text-paper"
        >
          Tanya admin
        </a>
        <button
          type="button"
          onClick={() => router.refresh()}
          className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-5 text-[0.84rem] font-semibold"
        >
          Cek sekarang
        </button>
      </div>
    </div>
  );
}
