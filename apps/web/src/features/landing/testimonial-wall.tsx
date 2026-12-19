import Image from "next/image";
import type { PublicTestimonial } from "@lessiap/shared";
import { SectionHeading } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";

export function TestimonialWall({ testimonials }: { testimonials: PublicTestimonial[] }) {
  return (
    <section id="testimoni" className="scroll-mt-28 bg-surface py-20 sm:py-28">
      <div className="container-x">
        <SectionHeading
          eyebrow="Cerita siswa"
          title={<>Yang berubah setelah ritmenya ketemu.</>}
          lead="Cerita ini dari siswa yang sudah mencoba latihan dan kelas. Foto adalah ilustrasi, bukan janji hasil."
        />

        <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3">
          {testimonials.map((item, index) => (
            <article
              key={item.id}
              className={`card group flex min-w-[82%] snap-start flex-col p-5 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift sm:min-w-0 ${index % 2 === 1 ? "sm:translate-y-6" : ""}`}
            >
              <div className="flex items-center gap-3">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-full border border-line bg-paper">
                  {item.imageUrl ? (
                    <Image src={item.imageUrl} alt="" fill sizes="48px" className="object-cover" />
                  ) : (
                    <span className="grid h-full place-items-center font-display text-lg font-bold text-brand">{item.name[0]}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{item.name}</p>
                  <p className="truncate text-[0.76rem] text-ink-soft">{item.campus}</p>
                </div>
                <Badge tone="lime" className="ml-auto shrink-0">Lolos PTN</Badge>
              </div>
              <blockquote className="mt-4 text-[0.92rem] leading-relaxed text-ink">
                “{item.quote}”
              </blockquote>
              <div className="mt-auto flex items-center justify-between pt-4 text-[0.7rem] text-ink-soft">
                <span>{item.program}</span>
                <span className="font-mono">{item.year}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
