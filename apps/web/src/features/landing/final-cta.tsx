import { KecaMascot, Pena, Buku } from "@/components/characters/keca";
import { ButtonLink } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="pb-10">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[30px] bg-brand-deep px-6 py-12 text-paper sm:px-10 sm:py-16">
          <div aria-hidden="true" className="grid-paper absolute inset-0 opacity-10" />
          <div aria-hidden="true" className="absolute -left-16 bottom-0 size-64 rounded-full bg-lime/15 blur-3xl" />
          <div className="relative mx-auto max-w-3xl text-center">
            <p className="font-mono text-[0.66rem] tracking-[0.18em] text-lime uppercase">Mulai hari ini</p>
            <h2 className="mt-4 text-[clamp(2.2rem,5vw,4rem)] font-bold text-paper">Satu soal dulu. Nanti kelihatan ritmenya.</h2>
            <p className="mx-auto mt-4 max-w-xl text-[0.98rem] leading-relaxed text-paper/80">
              Tidak perlu langsung membeli paket. Coba 10 soal gratis, baca pembahasannya, lalu putuskan langkah berikutnya.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/coba" variant="lime" size="lg">Coba 10 soal gratis <span aria-hidden="true">→</span></ButtonLink>
              <ButtonLink href="/daftar" variant="secondary" size="lg" className="border-paper/25 bg-transparent text-paper hover:bg-paper/10 hover:text-paper">
                Daftar akun
              </ButtonLink>
            </div>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute bottom-2 left-4 hidden items-end gap-2 sm:flex">
            <Pena size={72} />
            <Buku size={64} />
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-4 right-4 hidden sm:block">
            <KecaMascot size={120} mood="happy" />
          </div>
        </div>
      </div>
    </section>
  );
}
