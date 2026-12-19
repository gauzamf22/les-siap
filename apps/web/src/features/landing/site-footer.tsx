import Link from "next/link";
import { LogoLockup } from "@/components/brand/logo";
import { WhatsAppIcon } from "@/components/chat/whatsapp-icon";
import { WHATSAPP_NUMBER_DISPLAY, whatsappHref } from "@/content/contact";

const GROUPS = [
  {
    title: "Belajar",
    links: [
      { href: "/coba", label: "Coba 10 soal" },
      { href: "/daftar", label: "Daftar akun" },
      { href: "/masuk", label: "Masuk" },
      { href: "/dashboard", label: "Dashboard" },
    ],
  },
  {
    title: "Program",
    links: [
      { href: "/#program", label: "Paket dan harga" },
      { href: "/#subtes", label: "Subtes" },
      { href: "/#tutor", label: "Tutor" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="container-x py-12">
        <div className="grid gap-10 md:grid-cols-[1.2fr_0.6fr_0.6fr_1fr]">
          <div>
            <LogoLockup />
            <p className="mt-4 max-w-xs text-[0.86rem] leading-relaxed text-ink-soft">
              Bimbingan belajar UTBK 2027. Latihan per bab, pembahasan tiap jawaban, kelas online dan offline Jogja.
            </p>
            <p className="mt-4 text-[0.72rem] text-ink-soft">Dibuat untuk Les SIAP UTBK.</p>
          </div>

          {GROUPS.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <p className="mono-label">{group.title}</p>
              <ul className="mt-3 space-y-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-[0.85rem] text-ink-soft transition-colors hover:text-ink">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <p className="mono-label">Kontak</p>
            <a
              href={whatsappHref()}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3.5 py-2 text-[0.8rem] font-semibold hover:border-brand/40"
            >
              <WhatsAppIcon className="size-4 text-[#25D366]" />
              {WHATSAPP_NUMBER_DISPLAY}
            </a>
            <p className="mt-3 text-[0.74rem] leading-relaxed text-ink-soft">
              Admin Fikri. Jam kerja 08.00 sampai 21.00 WIB.
            </p>
            <p className="mt-4 font-mono text-[0.58rem] tracking-[0.12em] text-ink-soft uppercase">Jogja · Online nasional</p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 text-[0.72rem] text-ink-soft sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Les SIAP UTBK. Hak cipta dilindungi.</p>
          <p className="flex items-center gap-3">
            <span>Kode sumber berlisensi MIT.</span>
            <Link href="/masuk" className="hover:text-ink">Masuk</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
