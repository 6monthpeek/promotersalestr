import PeriodManager from "@/components/forms/PeriodManager";
import SliceManager from "@/components/forms/SliceManager";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function PeriodsPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold">Dönem Yönetimi</h1>
        <p className="text-sm text-slate-400">
          İstediğin ay için dönem oluştur, otomatik dilim taslakları üret veya özel tarih aralıklarını elle düzenle.
        </p>
      </header>
      <PeriodManager />
      <SliceManager />
    </div>
  );
}
