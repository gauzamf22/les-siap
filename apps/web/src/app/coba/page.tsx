import type { Metadata } from "next";
import { SimpleHeader } from "@/features/landing/simple-header";
import { SiteFooter } from "@/features/landing/site-footer";
import { ChatWidget } from "@/components/chat/chat-widget";
import { WhatsAppFloat } from "@/components/chat/whatsapp-float";
import { TrialExperience } from "@/features/trial/trial-experience";

export const metadata: Metadata = {
  title: "Coba 10 soal gratis",
  description: "Kerjakan 10 soal UTBK gratis tanpa akun. Lihat jawaban, kunci, dan pembahasan setiap soal.",
};

export const dynamic = "force-dynamic";

export default function CobaPage() {
  return (
    <>
      <SimpleHeader action={{ href: "/daftar", label: "Daftar" }} />
      <main className="min-h-[70dvh] bg-paper"><TrialExperience /></main>
      <SiteFooter />
      <WhatsAppFloat />
      <ChatWidget />
    </>
  );
}
