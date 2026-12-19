import Link from "next/link";
import { LogoLockup } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

export function SimpleHeader({ action = { href: "/masuk", label: "Masuk" } }: { action?: { href: string; label: string } }) {
  return (
    <header className="border-b border-line bg-paper/90 backdrop-blur">
      <div className="container-x flex min-h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="Beranda Les SIAP UTBK"><LogoLockup /></Link>
        <div className="flex items-center gap-2">
          <Link href="/#faq" className="hidden text-[0.82rem] font-medium text-ink-soft hover:text-ink sm:block">FAQ</Link>
          <ButtonLink href={action.href} variant="primary" size="sm">{action.label}</ButtonLink>
        </div>
      </div>
    </header>
  );
}
