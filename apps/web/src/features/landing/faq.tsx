import { Accordion } from "@/components/ui/accordion";
import { SectionHeading } from "@/components/ui/section";
import { FAQS } from "@/content/landing";
import { whatsappHref } from "@/content/contact";

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-28 py-20 sm:py-28">
      <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <SectionHeading eyebrow="FAQ" title={<>Pertanyaan yang sering muncul.</>} lead="Kalau belum terjawab, tanya Keca di pojok kanan bawah atau langsung ke admin." />
          <a
            href={whatsappHref()}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-6 inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-5 text-[0.85rem] font-semibold hover:border-brand/40"
          >
            Tanya admin di WhatsApp
          </a>
        </div>
        <Accordion items={FAQS} />
      </div>
    </section>
  );
}
