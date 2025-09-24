import { ReactNode } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/login");
  }
  const role = (session.user as any)?.role ?? "analyst";
  return (
    <div className="relative flex min-h-screen bg-grid-pattern bg-grid-pattern/20">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-500/5 via-transparent to-purple-500/10" />
      <Sidebar role={role} />
      <div className="relative flex min-h-screen flex-1 flex-col">
        <Topbar user={session.user} />
        <main className="flex-1 overflow-y-auto px-6 pb-12 pt-8">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
