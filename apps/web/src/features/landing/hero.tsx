import Link from "next/link";
import { KecaMascot } from "@/components/characters/keca";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/section";
import { formatNumber } from "@/lib/format";
import type { LandingPayload } from "@lessiap/shared";

const CARDS = [
  {
    code: "PK",
    name: "Pengetahuan Kuantitatif",
    meta: "20 soal · 20 menit",
    tone: "bg-brand text-paper",
    score: "78%",
    note: "akurasi keseluruhan",
  },
  {
    code: "PM",
    name: "Penalaran Matematika",
    meta: "20 soal · 42,5 menit",
    tone: "bg-lime text-brand-deep",
    score: "71%",
    note: "akurasi keseluruhan",
  },
  {
    code: "PU",
    name: "Penalaran Umum",
    meta: "30 soal · 30 menit",
    tone: "bg-amber text-ink",
    score: "74%",
    note: "akurasi keseluruhan",
  },
];

export function Hero({ data }: { data: LandingPayload }) {
  const stats = data.stats;
  return (
    <section className="relative overflow-hidden pb-16 pt-28 sm:pt-36" aria-labelledby="hero-title">
      <div aria-hidden="true" className="grid-paper pointer-events-none absolute inset-0 opacity-70" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 size-[34rem] rounded-full bg-lime/25 blur-3xl"
      />
      <div className="container-x relative">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <Eyebrow>Bimbingan belajar mandiri · UTBK 2027</Eyebrow>
            <h1 id="hero-title" className="mt-5 text-[clamp(2.9rem,7vw,5.4rem)] font-bold leading-[0.92]">
              Belajar yang <span className="relative whitespace-nowrap text-brand">nyantol</span>,
              <br />
              bukan cuma numpuk.
            </h1>
            <p className="mt-6 max-w-xl text-[1.04rem] leading-relaxed text-ink-soft">
              {formatNumber(stats.questions)} soal berkunci, {stats.chapters} bab, dan 24 sesi terstruktur untuk PK, PM, dan PU.
              Setiap jawaban dibahas sampai alasannya jelas.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/coba" variant="primary" size="lg">
                Coba 10 soal gratis
                <span aria-hidden="true">→</span>
              </ButtonLink>
              <ButtonLink href="#program" variant="secondary" size="lg">
                Lihat paket
              </ButtonLink>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-3">
              {[
                { label: "Soal berkunci", value: formatNumber(stats.questions) },
                { label: "Bab", value: formatNumber(stats.chapters) },
                { label: "Subtes", value: "3" },
              ].map((item) => (
                <div key={item.label} className="border-l-2 border-brand/25 pl-3">
                  <dt className="mono-label">{item.label}</dt>
                  <dd className="mt-1 font-display text-2xl font-bold tracking-[-0.04em]">{item.value}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-6 flex items-center gap-2 text-[0.8rem] text-ink-soft">
              <span aria-hidden="true" className="inline-block size-2 rounded-full bg-lime ring-2 ring-brand/20" />
              Tanpa akun untuk kuis pertama. Tanpa kartu kredit.
            </p>
          </div>

          <div className="relative">
            <div className="relative mx-auto max-w-md">
              <div className="card gloss relative z-10 overflow-hidden p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="mono-label">Latihan hari ini</p>
                    <p className="mt-1 font-display text-xl font-bold">Bilangan & operasi</p>
                  </div>
                  <span className="rounded-full bg-brand/10 px-2.5 py-1 font-mono text-[0.65rem] text-brand-deep">12 SOAL</span>
                </div>
                <div className="mt-4 space-y-2.5">
                  {[
                    ["A", "2/3", false],
                    ["B", "3/4", false],
                    ["C", "4/5", true],
                  ].map(([label, body, correct]) => (
                    <div
                      key={label as string}
                      className={
                        correct
                          ? "flex items-center gap-3 rounded-xl border border-brand/30 bg-brand/8 px-3 py-2.5"
                          : "flex items-center gap-3 rounded-xl border border-line px-3 py-2.5"
                      }
                    >
                      <span className="grid size-7 place-items-center rounded-lg border border-line bg-paper font-mono text-[0.7rem]">{label as string}</span>
                      <span className="text-[0.9rem] font-medium">{body as string}</span>
                      {correct ? <span className="ml-auto text-[0.7rem] font-semibold text-brand">Benar</span> : null}
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-xl bg-brand-deep p-3.5 text-paper">
                  <p className="font-mono text-[0.58rem] tracking-[0.16em] text-lime">KENAPA</p>
                  <p className="mt-1 text-[0.82rem] leading-relaxed text-paper/85">
                    Samakan penyebut dulu: 2/3 = 10/15, 3/4 = 11,25/15, 4/5 = 12/15. Jadi 4/5 paling besar.
                  </p>
                </div>
              </div>

              <div className="absolute -bottom-16 -left-16 z-20 hidden animate-float sm:block">
                <KecaMascot size={98} mood="happy" />
              </div>

              <div className="absolute -right-3 -top-8 z-0 hidden rotate-6 rounded-2xl border border-line bg-surface p-3 shadow-soft sm:block">
                <p className="mono-label">Streak</p>
                <p className="font-display text-2xl font-bold text-brand-deep">7 hari</p>
              </div>
            </div>

            <div className="mt-10 grid gap-2 sm:mt-6 sm:grid-cols-3">
              {CARDS.map((card, index) => (
                <div
                  key={card.code}
                  className={`${card.tone} rounded-2xl p-3.5 shadow-soft transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:shadow-lift sm:first:mt-3`}
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <p className="font-mono text-[0.62rem] tracking-[0.16em] opacity-80">{card.code}</p>
                  <p className="mt-1 text-[0.78rem] font-semibold leading-tight">{card.name}</p>
                  <p className="mt-2 font-mono text-[0.58rem] opacity-75">{card.meta}</p>
                  <p className="mt-2 font-display text-xl font-bold">{card.score}</p>
                  <p className="text-[0.58rem] opacity-70">{card.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-14 text-[0.78rem] text-ink-soft">
          Sudah dipakai {formatNumber(stats.students)} siswa aktif.{" "}
          <Link href="/daftar" className="font-semibold text-brand underline decoration-brand/30 underline-offset-4 hover:decoration-brand">
            Daftar akun
          </Link>{" "}
          untuk menyimpan progres.
        </p>
      </div>
    </section>
  );
}
