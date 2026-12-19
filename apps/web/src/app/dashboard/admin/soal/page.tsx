import type { Metadata } from "next";
import { QuestionsTable } from "@/features/admin/questions-table";

export const metadata: Metadata = { title: "Bank soal" };

export default function AdminQuestionsPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="mono-label">Admin · Soal</p>
        <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.7rem)] font-bold">Bank soal.</h1>
        <p className="mt-2 text-[0.92rem] text-ink-soft">Soal dari modul sudah berkunci. Tambahan admin memakai format yang sama supaya pembahasan tetap konsisten.</p>
      </div>
      <QuestionsTable />
    </div>
  );
}
