import type { Metadata } from "next";
import { DrillReview } from "@/features/dashboard/drill-review";

export const metadata: Metadata = { title: "Pembahasan latihan" };

export default async function HasilPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DrillReview attemptId={id} />;
}
