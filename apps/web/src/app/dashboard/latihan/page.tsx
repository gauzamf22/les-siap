import type { Metadata } from "next";
import { serverApi } from "@/lib/api/server";
import { DrillLauncher } from "@/features/dashboard/drill-launcher";
import { EmptyState } from "@/components/ui/section";

export const metadata: Metadata = { title: "Latihan" };

interface Chapter {
  id: string;
  subtest: string;
  number: number;
  title: string;
  priority: string;
  questionCount: number;
}

export default async function LatihanPage({ searchParams }: { searchParams: Promise<{ bab?: string }> }) {
  const [{ bab }, chapters] = await Promise.all([searchParams, serverApi<Chapter[]>("/student/chapters")]);
  if (!chapters) return <EmptyState title="Daftar bab belum bisa dimuat" body="Coba muat ulang halaman ini." />;
  if (!chapters.length) return <EmptyState title="Belum ada bab" body="Bank soal belum siap. Hubungi admin." />;
  return <DrillLauncher chapters={chapters} initialChapter={bab} />;
}
