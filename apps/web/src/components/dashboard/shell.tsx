"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { SessionUser } from "@lessiap/shared";
import { LogoLockup, LogoMark } from "@/components/brand/logo";
import { LogoutButton } from "./logout-button";
import { whatsappHref } from "@/content/contact";
import { ChatWidget } from "@/components/chat/chat-widget";
import { cn } from "@/lib/cn";

interface NavItem {
  href: string;
  label: string;
}

const STUDENT_NAV: NavItem[] = [
  { href: "/dashboard", label: "Ringkasan" },
  { href: "/dashboard/latihan", label: "Latihan" },
  { href: "/dashboard/riwayat", label: "Riwayat" },
  { href: "/dashboard/peringkat", label: "Peringkat" },
  { href: "/dashboard/jadwal", label: "Jadwal" },
  { href: "/dashboard/paket", label: "Paket" },
  { href: "/dashboard/profil", label: "Profil" },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/dashboard", label: "Ikhtisar" },
  { href: "/dashboard/admin/pengguna", label: "Pengguna" },
  { href: "/dashboard/admin/progres", label: "Progres" },
  { href: "/dashboard/admin/soal", label: "Soal" },
  { href: "/dashboard/admin/paket", label: "Paket" },
  { href: "/dashboard/admin/jadwal", label: "Jadwal" },
  { href: "/dashboard/admin/testimoni", label: "Testimoni" },
  { href: "/dashboard/admin/pengumuman", label: "Pengumuman" },
];

export function DashboardShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isAdmin = user.role === "admin";
  const nav = isAdmin ? [...STUDENT_NAV.slice(0, 1), ...ADMIN_NAV, ...STUDENT_NAV.slice(1)] : STUDENT_NAV;
  const mobile = isAdmin ? ADMIN_NAV.slice(0, 4) : STUDENT_NAV.slice(0, 4);

  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href));

  const navList = (
    <nav aria-label="Navigasi dashboard" className="grid gap-0.5">
      {nav.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          prefetch={false}
          onClick={() => setOpen(false)}
          aria-current={isActive(item.href) ? "page" : undefined}
          className={cn(
            "flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-[0.86rem] font-medium transition-colors",
            isActive(item.href) ? "bg-brand-deep text-paper" : "text-ink-soft hover:bg-ink/5 hover:text-ink",
          )}
        >
          <span aria-hidden="true" className={cn("size-1.5 rounded-full", isActive(item.href) ? "bg-lime" : "bg-line")} />
          {item.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="min-h-dvh bg-paper">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-line bg-surface px-4 py-5 lg:flex">
        <Link href="/" aria-label="Beranda"><LogoLockup /></Link>
        <div className="mt-7 flex-1 overflow-y-auto">{navList}</div>
        <div className="mt-4 rounded-2xl border border-line bg-paper p-3">
          <p className="text-[0.78rem] font-semibold">Butuh bantuan?</p>
          <p className="mt-1 text-[0.72rem] leading-relaxed text-ink-soft">Tanya admin Fikri soal paket, jadwal, atau akun.</p>
          <a
            href={whatsappHref()}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-2 inline-flex text-[0.74rem] font-semibold text-brand-deep underline underline-offset-2"
          >
            Chat WhatsApp
          </a>
        </div>
        <div className="mt-4 flex items-center gap-2 border-t border-line pt-3">
          <span className="grid size-9 place-items-center rounded-full bg-brand/10 font-display text-sm font-bold text-brand-deep">
            {user.name.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.8rem] font-semibold">{user.name}</p>
            <p className="truncate text-[0.66rem] text-ink-soft">{isAdmin ? "Admin" : "Siswa"}</p>
          </div>
          <LogoutButton />
        </div>
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur lg:hidden">
          <div className="flex min-h-14 items-center justify-between px-4">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid size-10 place-items-center rounded-xl border border-line bg-surface"
              aria-label="Buka menu"
            >
              <span aria-hidden="true" className="grid gap-1">
                <span className="block h-0.5 w-4 rounded bg-ink" />
                <span className="block h-0.5 w-4 rounded bg-ink" />
                <span className="block h-0.5 w-4 rounded bg-ink" />
              </span>
            </button>
            <Link href="/dashboard" aria-label="Ringkasan"><LogoMark size={30} /></Link>
            <span className="grid size-9 place-items-center rounded-full bg-brand/10 font-display text-xs font-bold text-brand-deep">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
          </div>
        </header>

        {open ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button type="button" aria-label="Tutup menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-ink/30" />
            <div className="absolute inset-y-0 left-0 w-72 overflow-y-auto bg-surface p-4 shadow-lift">
              <div className="flex items-center justify-between">
                <LogoLockup />
                <button type="button" onClick={() => setOpen(false)} aria-label="Tutup" className="grid size-9 place-items-center rounded-full border border-line">×</button>
              </div>
              <div className="mt-6">{navList}</div>
              <div className="mt-6 border-t border-line pt-4"><LogoutButton /></div>
            </div>
          </div>
        ) : null}

        <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-5 sm:px-6 lg:pb-10 lg:pt-8">{children}</main>
      </div>

      <nav aria-label="Navigasi bawah" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-md items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
          {mobile.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[0.62rem] font-semibold",
                isActive(item.href) ? "text-brand-deep" : "text-ink-soft",
              )}
            >
              <span aria-hidden="true" className={cn("size-1.5 rounded-full", isActive(item.href) ? "bg-brand" : "bg-line")} />
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
      <ChatWidget />
    </div>
  );
}
