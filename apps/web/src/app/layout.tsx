import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/martian-mono";
import "./globals.css";
import "katex/dist/katex.min.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Les SIAP UTBK — Belajar yang nyantol",
    template: "%s · Les SIAP UTBK",
  },
  description:
    "629 soal berkunci, 33 bab, dan 24 sesi terstruktur untuk UTBK 2027. Coba 10 soal gratis tanpa akun.",
  keywords: ["UTBK", "SNBT", "bimbel", "Penalaran Umum", "Penalaran Matematika", "Pengetahuan Kuantitatif"],
  openGraph: {
    title: "Les SIAP UTBK",
    description: "Belajar yang nyantol, bukan cuma numpuk.",
    type: "website",
    locale: "id_ID",
    siteName: "Les SIAP UTBK",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0B3D2E",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
