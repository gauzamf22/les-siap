import type { LandingPayload } from "@lessiap/shared";

const inDays = (days: number, hour = 19) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};

export const FALLBACK_LANDING: LandingPayload = {
  stats: { questions: 629, chapters: 33, packages: 4, students: 2 },
  packages: [
    {
      id: "online-privat",
      slug: "online-privat",
      name: "Online Privat",
      mode: "online",
      sessionsPerMonth: 8,
      minutesPerSession: 90,
      priceIdr: 650_000,
      description: "Delapan sesi privat online per bulan. Materi disesuaikan target kampusmu.",
      features: ["8 sesi per bulan", "90 menit per sesi", "Rekaman sesi", "Latihan terarah"],
      sortOrder: 1,
    },
    {
      id: "online-grup",
      slug: "online-grup",
      name: "Online Grup",
      mode: "online",
      sessionsPerMonth: 4,
      minutesPerSession: 120,
      priceIdr: 350_000,
      description: "Belajar bersama teman dari seluruh Indonesia dengan kelas grup online.",
      features: ["4 sesi per bulan", "120 menit per sesi", "Grup kecil", "Bank soal lengkap"],
      sortOrder: 2,
    },
    {
      id: "offline-privat",
      slug: "offline-privat",
      name: "Offline Privat",
      mode: "offline",
      sessionsPerMonth: 8,
      minutesPerSession: 120,
      priceIdr: 850_000,
      description: "Pendampingan privat tatap muka di Jogja. Fokus pada bab yang paling sulit.",
      features: ["8 sesi per bulan", "120 menit per sesi", "Tatap muka di Jogja", "Evaluasi tiap pekan"],
      sortOrder: 3,
    },
    {
      id: "offline-grup",
      slug: "offline-grup",
      name: "Offline Grup",
      mode: "offline",
      sessionsPerMonth: 4,
      minutesPerSession: 150,
      priceIdr: 450_000,
      description: "Kelas grup tatap muka di Jogja dengan diskusi dan try out bersama.",
      features: ["4 sesi per bulan", "150 menit per sesi", "Tatap muka di Jogja", "Try out berkala"],
      sortOrder: 4,
    },
  ],
  testimonials: [
    { id: "t1", name: "Nadya P", campus: "Teknik Industri UGM", program: "Online Privat", quote: "Pembahasannya bikin aku paham kenapa jawabannya begitu, bukan cuma hafal kunci.", imageUrl: "/media/testimonials/t1.webp", year: 2026 },
    { id: "t2", name: "Raka A", campus: "Ilmu Komputer ITB", program: "Online Grup", quote: "Timer latihannya bikin terbiasa kerja cepat. Waktu UTBK jadi jauh lebih tenang.", imageUrl: "/media/testimonials/t2.webp", year: 2026 },
    { id: "t3", name: "Salsabila R", campus: "Kedokteran UNAIR", program: "Online Privat", quote: "Latihan per bab bikin tahu bagian mana yang masih bocor. Progresnya kelihatan.", imageUrl: "/media/testimonials/t3.webp", year: 2026 },
    { id: "t4", name: "Bagas W", campus: "Statistika UI", program: "Offline Privat", quote: "Sesi tatap muka di Jogja enak, bisa langsung tanya bagian yang bikin bingung.", imageUrl: "/media/testimonials/t4.webp", year: 2026 },
    { id: "t5", name: "Aulia M", campus: "Akuntansi UGM", program: "Offline Grup", quote: "Belajar bareng bikin nggak gampang menyerah. Diskusi soalnya seru.", imageUrl: "/media/testimonials/t5.webp", year: 2026 },
    { id: "t6", name: "Dimas F", campus: "Teknik Sipil ITS", program: "Online Grup", quote: "Penalaran umum jadi lebih masuk akal setelah dibedah satu per satu.", imageUrl: "/media/testimonials/t6.webp", year: 2026 },
  ],
  classes: [
    { id: "c1", title: "PK: strategi hitung cepat", mode: "online", startsAt: inDays(2), durationMinutes: 90, location: null, meetingUrl: "https://meet.google.com/les-siap-utbk" },
    { id: "c2", title: "PU: deduktif tanpa jebakan", mode: "online", startsAt: inDays(4), durationMinutes: 90, location: null, meetingUrl: "https://meet.google.com/les-siap-utbk" },
    { id: "c3", title: "PM: membaca tabel dan tren", mode: "online", startsAt: inDays(7), durationMinutes: 90, location: null, meetingUrl: "https://meet.google.com/les-siap-utbk" },
    { id: "c4", title: "PK: geometri bidang datar", mode: "offline", startsAt: inDays(9), durationMinutes: 120, location: "Jogja, Les SIAP UTBK", meetingUrl: null },
  ],
};
