import type { Metadata } from "next";
import { DrillRunner } from "@/features/dashboard/drill-runner";

export const metadata: Metadata = { title: "Mengerjakan latihan" };

export default async function LatihanRunnerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DrillRunner attemptId={id} />;
}
