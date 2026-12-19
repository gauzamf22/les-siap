import type { Metadata } from "next";
import Link from "next/link";
import { QuestionEditor } from "@/features/admin/question-editor";

export const metadata: Metadata = { title: "Ubah soal" };

export default async function EditQuestionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="space-y-5">
      <div>
        <Link href="/dashboard/admin/soal" className="text-[0.76rem] font-semibold text-ink-soft hover:text-ink">← Bank soal</Link>
        <h1 className="mt-2 text-[clamp(1.8rem,4vw,2.6rem)] font-bold">Ubah soal.</h1>
      </div>
      <QuestionEditor questionId={id} />
    </div>
  );
}
