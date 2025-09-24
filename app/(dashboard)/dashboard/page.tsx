import db from "@/lib/db";
import Entry from "@/models/Entry";
import Slice from "@/models/Slice";
import Period from "@/models/Period";
import { Types } from "mongoose";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import PageHeader from "@/components/layout/PageHeader";
import Link from "next/link";

interface SectionTotals {
  adet: number;
  ciro: number;
}

function formatNumber(value: number) {
  return value.toLocaleString("tr-TR");
}

function formatCurrency(value: number) {
  return `₺${value.toLocaleString("tr-TR", { minimumFractionDigits: 0 })}`;
}

async function getSummary() {
  await db();
  const slicesLean = (await Slice.find().sort({ end: -1 }).limit(1).lean()) as Array<{
    _id: Types.ObjectId;
    periodId: Types.ObjectId;
    label: string;
    type: string;
    start: Date;
    end: Date;
  }>;
  const latestSlice = slicesLean[0] ?? null;
  const matchStage = latestSlice ? { sliceId: latestSlice._id } : {};
  const totalsRaw = await Entry.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: "$section",
        adet: { $sum: "$adet" },
        ciro: { $sum: "$ciro" }
      }
    }
  ]);
  const bySection = totalsRaw.reduce<Record<string, SectionTotals>>((acc, doc) => {
    acc[doc._id] = { adet: doc.adet, ciro: doc.ciro };
    return acc;
  }, {});
  const period = latestSlice
    ? ((await Period.findById(latestSlice.periodId).lean()) as
        | ({ _id: Types.ObjectId; label: string })
        | null)
    : null;

  const overall = totalsRaw.reduce(
    (acc, doc) => {
      acc.adet += doc.adet;
      acc.ciro += doc.ciro;
      return acc;
    },
    { adet: 0, ciro: 0 }
  );

  const slicesForPeriod = period
    ? ((await Slice.find({ periodId: period._id }).sort({ order: 1 }).lean()) as Array<{
        _id: Types.ObjectId;
        label: string;
        order: number;
        type: "weekly_cumulative" | "monthly_total";
      }>)
    : [];

  return { latestSlice, bySection, period, overall, slicesForPeriod };
}

const sectionConfig: Record<string, { title: string; tone: "success" | "warning"; description: string }> = {
  "C&P": {
    title: "C&P Segmenti",
    tone: "success",
    description: "Mediamarkt kanalındaki klasik portföy"
  },
  GAMING: {
    title: "Gaming Segmenti",
    tone: "warning",
    description: "Rekabet yoğun yüksek marjlı ürünler"
  }
};

export default async function DashboardPage() {
  const summary = await getSummary();
  const segments = Object.entries(sectionConfig).map(([key, config]) => ({
    key,
    config,
    totals: summary.bySection[key] ?? { adet: 0, ciro: 0 }
  }));

  return (
    <>
      <PageHeader
        title="Kontrol Paneli"
        subtitle={summary.period ? `${summary.period.label} dönemine ait son veriler` : "Henüz dönem verisi yok"}
      />

      <section className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader className="items-start">
            <div>
              <CardTitle>Özet Performans</CardTitle>
              <p className="mt-2 text-2xl font-semibold text-white">{formatCurrency(summary.overall.ciro)}</p>
              <p className="text-sm text-slate-400">Toplam ciro • {formatNumber(summary.overall.adet)} adet</p>
            </div>
            {summary.latestSlice && (
              <Badge tone="default">
                {summary.latestSlice.label}
              </Badge>
            )}
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {segments.map(({ key, config, totals }) => (
              <div key={key} className="rounded-xl border border-white/5 bg-slate-900/60 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">{config.title}</p>
                    <p className="text-xs text-slate-400">{config.description}</p>
                  </div>
                  <Badge tone={config.tone}>{formatNumber(totals.adet)} adet</Badge>
                </div>
                <p className="mt-4 text-lg font-semibold text-brand-200">{formatCurrency(totals.ciro)}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="items-start">
            <CardTitle>Hızlı Aksiyonlar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-300">
            <Link href="/sales" className="block rounded-lg border border-white/5 bg-slate-900/50 p-3 transition hover:border-brand-500/60 hover:bg-brand-500/10">
              Yeni satış dilimlerini güncelle
            </Link>
            <Link href="/market-share" className="block rounded-lg border border-white/5 bg-slate-900/50 p-3 transition hover:border-brand-500/60 hover:bg-brand-500/10">
              Rakip verilerini gir ve grafikleri güncelle
            </Link>
            <Link href="/admin/categories" className="block rounded-lg border border-white/5 bg-slate-900/50 p-3 transition hover:border-slate-700/60 hover:bg-slate-900/70">
              Kategori ve mal kodu yönetimi
            </Link>
          </CardContent>
        </Card>
      </section>

      {summary.latestSlice && (
        <section className="grid gap-6 lg:grid-cols-[2fr,1fr]">
          <Card>
            <CardHeader className="items-start">
              <div>
                <CardTitle>Son Dilimin Detayları</CardTitle>
                <p className="mt-1 text-sm text-slate-400">
                  {summary.period?.label ?? ""} • {summary.latestSlice.label}
                </p>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4 text-sm text-slate-300">
                <div>
                  <p className="text-xs uppercase text-slate-500">Başlangıç</p>
                  <p className="font-semibold text-white">
                    {new Date(summary.latestSlice.start).toLocaleDateString("tr-TR")}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase text-slate-500">Bitiş</p>
                  <p className="font-semibold text-white">
                    {new Date(summary.latestSlice.end).toLocaleDateString("tr-TR")}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase text-slate-500">Dilim Tipi</p>
                  <p className="font-semibold text-white">
                    {summary.latestSlice.type === "monthly_total" ? "Aylık Toplam" : "Kümülatif Hafta"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Diğer Dilimler</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {summary.slicesForPeriod.map((slice) => (
                <div
                  key={slice._id.toString()}
                  className={`flex items-center justify-between rounded-lg border border-white/5 px-3 py-2 text-sm ${
                    slice._id.toString() === summary.latestSlice!._id.toString()
                      ? "border-brand-400/70 bg-brand-500/10 text-white"
                      : "bg-slate-900/50 text-slate-300"
                  }`}
                >
                  <span>{slice.label}</span>
                  <span className="text-xs uppercase text-slate-400">
                    {slice.type === "monthly_total" ? "Aylık" : `Hafta ${slice.order}`}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      )}
    </>
  );
}
