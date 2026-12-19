import { SectionHeading } from "@/components/ui/section";
import { SUBTEST_ROWS } from "@/content/landing";
import { Badge } from "@/components/ui/badge";

export function SubtestTable() {
  return (
    <section id="subtes" className="scroll-mt-28 bg-surface py-20 sm:py-28">
      <div className="container-x">
        <SectionHeading
          eyebrow="Subtes"
          title={<>Tiga subtes, satu ritme latihan.</>}
          lead="Waktu di latihan mengikuti waktu resmi per soal. Jadi kamu terbiasa bekerja di bawah tekanan yang wajar."
        />

        <div className="mt-10 hidden overflow-hidden rounded-card border border-line bg-paper md:block">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Rincian subtes UTBK, jumlah soal, waktu, dan bab</caption>
            <thead>
              <tr className="border-b border-line bg-brand-deep text-paper">
                <th scope="col" className="px-5 py-3 font-mono text-[0.62rem] font-normal tracking-[0.16em] uppercase">Kode</th>
                <th scope="col" className="px-5 py-3 font-mono text-[0.62rem] font-normal tracking-[0.16em] uppercase">Subtes</th>
                <th scope="col" className="px-5 py-3 font-mono text-[0.62rem] font-normal tracking-[0.16em] uppercase">Soal UTBK</th>
                <th scope="col" className="px-5 py-3 font-mono text-[0.62rem] font-normal tracking-[0.16em] uppercase">Waktu</th>
                <th scope="col" className="px-5 py-3 font-mono text-[0.62rem] font-normal tracking-[0.16em] uppercase">Bab</th>
                <th scope="col" className="px-5 py-3 font-mono text-[0.62rem] font-normal tracking-[0.16em] uppercase">Fokus</th>
              </tr>
            </thead>
            <tbody>
              {SUBTEST_ROWS.map((row) => (
                <tr key={row.code} className="border-b border-line last:border-0 hover:bg-lime/12">
                  <td className="px-5 py-4"><Badge tone={row.code === "PK" ? "brand" : row.code === "PM" ? "lime" : "amber"}>{row.code}</Badge></td>
                  <td className="px-5 py-4 font-display text-[1.05rem] font-semibold">{row.name}</td>
                  <td className="px-5 py-4 font-mono text-[0.82rem]">{row.questions}</td>
                  <td className="px-5 py-4 text-[0.88rem]">{row.timeLabel}</td>
                  <td className="px-5 py-4 font-mono text-[0.82rem]">{row.chapters}</td>
                  <td className="px-5 py-4 text-[0.84rem] text-ink-soft">{row.focus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 grid gap-3 md:hidden">
          {SUBTEST_ROWS.map((row) => (
            <article key={row.code} className="card p-5">
              <div className="flex items-center justify-between">
                <Badge tone={row.code === "PK" ? "brand" : row.code === "PM" ? "lime" : "amber"}>{row.code}</Badge>
                <span className="font-mono text-[0.66rem] text-ink-soft">{row.chapters} BAB</span>
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold">{row.name}</h3>
              <p className="mt-1 text-[0.86rem] text-ink-soft">{row.focus}</p>
              <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-3 text-[0.82rem]">
                <div><dt className="mono-label">Soal</dt><dd className="mt-0.5 font-mono">{row.questions}</dd></div>
                <div><dt className="mono-label">Waktu</dt><dd className="mt-0.5">{row.timeLabel}</dd></div>
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
