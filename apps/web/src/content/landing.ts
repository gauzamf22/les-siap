import { SUBTESTS } from "@lessiap/shared";

export const PROBLEMS = [
  {
    id: "numppuk",
    chip: "Materi numpuk tapi nggak nyantol",
    title: "Satu bab, satu alasan yang jelas",
    body: "Latihan dibagi per bab. Setiap jawaban punya blok Kenapa, jadi kamu tahu alasan kuncinya, bukan cuma menghafal pilihan.",
    mood: "thinking" as const,
  },
  {
    id: "stagnan",
    chip: "Skor try out stagnan",
    title: "Lihat bocornya, bukan cuma nilainya",
    body: "Akurasi per subtes dan per bab ditampilkan. Kamu bisa memilih bab dengan akurasi terendah untuk latihan berikutnya.",
    mood: "pointing" as const,
  },
  {
    id: "bingung",
    chip: "Bingung mulai dari mana",
    title: "Mulai dari 10 soal gratis",
    body: "Tanpa akun, tanpa kartu. Setelah tahu posisimu, dashboard merekomendasikan bab berikutnya yang paling perlu dibenahi.",
    mood: "happy" as const,
  },
  {
    id: "sendiri",
    chip: "Belajar sendirian gampang burnout",
    title: "Ada kelas dan teman belajar",
    body: "Kelas online nasional dan offline Jogja. Pilih paket privat atau grup, lalu atur ritme dengan admin.",
    mood: "idle" as const,
  },
  {
    id: "salah",
    chip: "Salah jawab tapi nggak tahu kenapa",
    title: "Pembahasan menempel di setiap soal",
    body: "Jawabanmu, kunci, dan alasannya tampil berdampingan. Pembahasan diambil dari modul Les SIAP, termasuk langkah hitungnya.",
    mood: "thinking" as const,
  },
  {
    id: "jadwal",
    chip: "Jadwal kelas bentrok",
    title: "Jadwal jelas, bisa direncanakan",
    body: "Kelas online dan offline ditampilkan lengkap dengan waktu, lokasi, dan tautan meeting. Datang 10 menit lebih awal.",
    mood: "happy" as const,
  },
];

export const STEPS = [
  { step: "01", title: "Coba 10 soal", body: "Pilih PK, PM, atau PU. Tanpa akun, hasil langsung keluar dengan pembahasan." },
  { step: "02", title: "Daftar akun", body: "Email dan password. Status awal menunggu, jadi tidak ada akun liar." },
  { step: "03", title: "Verifikasi admin", body: "Admin mengaktifkan akun. Halaman menunggu menampilkan statusnya." },
  { step: "04", title: "Latihan dan pantau", body: "Kerjakan 12 soal per sesi, lihat alasan jawaban, dan pantau akurasi." },
];

export const FAQS = [
  { title: "Apakah harus punya akun untuk mencoba?", body: "Tidak. Halaman Coba memberi 10 soal gratis tanpa akun. Akun baru diperlukan saat kamu ingin menyimpan progres dan masuk dashboard." },
  { title: "Berapa lama akun diverifikasi?", body: "Admin memeriksa secara manual. Biasanya di hari yang sama pada jam kerja. Kamu bisa menunggu di halaman status setelah mendaftar." },
  { title: "Apakah setiap soal punya pembahasan?", body: "Ya. Setiap soal punya kunci dan blok Kenapa. Kalau sebuah pembahasan kosong, kunci tetap tampil dan pembahasan lengkap dibahas di sesi kelas." },
  { title: "Bagaimana cara membayar paket?", body: "Pembayaran diatur langsung dengan admin Fikri lewat WhatsApp. Sebutkan nama paket, admin akan menjelaskan langkah dan mengaktifkan pendaftaran." },
  { title: "Apakah kelas offline tersedia di luar Jogja?", body: "Kelas offline saat ini hanya di Jogja. Untuk luar Jogja, pilih paket online privat atau online grup." },
  { title: "Apakah nama saya muncul di peringkat?", body: "Peringkat menampilkan nama depan dan inisial. Kamu bisa menyembunyikan nama lewat menu Profil, dan peringkatmu sendiri tetap terlihat." },
  { title: "Apa yang terjadi kalau waktu latihan habis?", body: "Latihan otomatis dikumpulkan. Jawaban yang belum diisi dihitung belum tepat, dan pembahasan tetap bisa dibuka." },
];

export const SUBTEST_ROWS = (["PK", "PM", "PU"] as const).map((code) => {
  const meta = SUBTESTS[code];
  const timeLabel = meta.utbkMinutes === 42.5 ? "42,5 menit" : `${meta.utbkMinutes} menit`;
  return {
    code,
    name: meta.name,
    questions: meta.utbkQuestions,
    timeLabel,
    chapters: meta.chapterCount,
    focus: meta.description,
  };
});

export const TRUST_ITEMS = [
  "629 soal berkunci",
  "33 bab",
  "24 sesi terstruktur",
  "3 subtes",
  "Offline Jogja",
  "Online nasional",
  "Pembahasan tiap soal",
];
