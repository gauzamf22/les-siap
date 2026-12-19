import { STEPS } from "@/content/landing";
import { SectionHeading } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button";

export function HowItWorks() {
  return (
    <section id="cara" className="scroll-mt-28 py-20 sm:py-28">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Cara kerja"
            title={<>Empat langkah, tanpa drama.</>}
            lead="Mulai dari rasa penasaran, lanjut ke ritme belajar yang bisa kamu jaga."
          />
          <ButtonLink href="/coba" variant="secondary" size="md" className="shrink-0">
            Mulai dari langkah pertama
          </ButtonLink>
        </div>

        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.step} className="relative">
              <div className="card h-full p-5 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[0.66rem] tracking-[0.16em] text-brand">{step.step}</span>
                  {index < STEPS.length - 1 ? (
                    <span aria-hidden="true" className="hidden text-ink-soft/50 lg:inline">→</span>
                  ) : null}
                </div>
                <h3 className="mt-4 font-display text-[1.25rem] font-semibold">{step.title}</h3>
                <p className="mt-2 text-[0.88rem] leading-relaxed text-ink-soft">{step.body}</p>
              </div>
              {index < STEPS.length - 1 ? (
                <span aria-hidden="true" className="absolute -bottom-2 left-1/2 hidden h-4 w-px bg-line lg:hidden" />
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
