import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/shell";
import { currentUser } from "@/lib/api/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const me = await currentUser();
  if (!me) redirect("/masuk");
  if (me.user.status !== "active") redirect("/menunggu");
  return <DashboardShell user={me.user}>{children}</DashboardShell>;
}
