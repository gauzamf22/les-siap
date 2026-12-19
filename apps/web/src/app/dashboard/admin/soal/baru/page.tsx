import type { Metadata } from "next";
import Link from "next/link";
import { QuestionEditor } from "@/features/admin/question-editor";

export const metadata: Metadata = { title: "Soal baru" };

export default function NewQuestionPage() {
  return (
    <div className="space-y-5">
      <div>
        <Link href="/dashboard/admin/soal" className="text-[0.76rem] font-semibold text-ink-soft hover:text-ink">← Bank soal</Link>
        <h1 className="mt-2 text-[clamp(1.8rem,4vw,2.6rem)] font-bold">Tambah soal.</h1>
        <p className="mt-2 text-[0.9rem] text-ink-soft">Pastikan kunci dan pembahasan konsisten. Soal aktif langsung masuk kandidat latihan.</p>
      </div>
      <QuestionEditor />
    </div>
  );
}
