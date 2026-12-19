import Image from "next/image";
import { SectionHeading } from "@/components/ui/section";
import { whatsappHref } from "@/content/contact";

const TUTORS = [
  {
    name: "Fikri",
    role: "Koordinator kelas & paket",
    photo: "/media/tutors/fikri.webp",
    quote: "Kalau bingung mulai dari mana, tanya aku. Kita cari ritme yang masuk dulu.",
    tilt: "rotate-[-2.5deg]",
    swing: "animate-swing-a",
  },
  {
    name: "Fadhil",
    role: "Pendamping latihan & pembahasan",
    photo: "/media/tutors/fadhil.webp",
    quote: "Soal yang salah itu bahan bagus. Kita bedah sampai kelihatan polanya.",
    tilt: "rotate-[2deg]",
    swing: "animate-swing-b",
  },
];

export function TutorsHanging() {
  return (
    <section id="tutor" className="relative scroll-mt-28 overflow-hidden py-20 sm:py-28">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-line" />
      <div className="container-x">
        <SectionHeading
          eyebrow="Tutor"
          title={<>Yang nemenin kamu, bukan cuma namanya.</>}
          lead="Dua tutor, satu tujuan: bikin alasan di balik jawaban terasa masuk akal. Tanya langsung kalau perlu."
          align="center"
        />

        <div className="relative mx-auto mt-12 max-w-3xl">
          <div aria-hidden="true" className="absolute inset-x-4 top-0 h-2 rounded-full bg-gradient-to-b from-ink/25 to-ink/10 shadow-inner sm:inset-x-10" />
          <div aria-hidden="true" className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-brand" />

          <div className="grid grid-cols-2 gap-3 pt-6 sm:gap-10 sm:pt-10">
            {TUTORS.map((tutor) => (
              <article key={tutor.name} className={`group ${tutor.swing} origin-top`}>
                <div className={`mx-auto max-w-[17rem] ${tutor.tilt} rounded-[6px] border border-line bg-surface p-2.5 pb-4 shadow-lift transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-0`}>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] bg-line">
                    <Image
                      src={tutor.photo}
                      alt={`Foto ${tutor.name}, tutor Les SIAP UTBK`}
                      fill
                      sizes="(max-width: 640px) 45vw, 260px"
                      className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                      priority={false}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/45 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    <p className="absolute inset-x-2 bottom-2 translate-y-2 rounded-lg bg-paper/95 p-2 text-[0.68rem] leading-snug text-ink opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      {tutor.quote}
                    </p>
                  </div>
                  <div className="px-1 pt-3">
                    <p className="font-display text-lg font-semibold leading-none">{tutor.name}</p>
                    <p className="mt-1 text-[0.7rem] text-ink-soft">{tutor.role}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          <a
            href={whatsappHref("Halo Kak Fikri, saya mau tanya jadwal kelas Les SIAP UTBK.")}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-5 text-[0.85rem] font-semibold hover:border-brand/40"
          >
            Tanya Fikri di WhatsApp
          </a>
          <span className="text-[0.78rem] text-ink-soft">Foto asli tutor Les SIAP UTBK.</span>
        </div>
      </div>
    </section>
  );
}
