import Link from "next/link";
import clsx from "clsx";
import db from "@/lib/db";
import Period from "@/models/Period";
import Entry from "@/models/Entry";
import { Types } from "mongoose";
import PageHeader from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

type SectionKey = "C&P" | "GAMING";

type SearchParams = Record<string, string | string[] | undefined>;

type SectionTotals = {
  adet: number;
  ciro: number;
};

type PeriodLean = {
  _id: Types.ObjectId;
  year: number;
  month: number;
  label: string;
};

function zeroSectionTotals(): Record<SectionKey, SectionTotals> {
  return {
    "C&P": { adet: 0, ciro: 0 },
    GAMING: { adet: 0, ciro: 0 }
  };
}

function formatNumber(value: number) {
  return value.toLocaleString("tr-TR");
}

function formatCurrency(value: number) {
  return `₺${value.toLocaleString("tr-TR", { minimumFractionDigits: 0 })}`;
}

function padMonth(month: number) {
  return month.toString().padStart(2, "0");
}

function ensureString(param?: string | string[]) {
  return Array.isArray(param) ? param[0] : param;
}

export default async function SalesIndexPage({
  searchParams = {}
}: {
  searchParams?: SearchParams;
}) {
  await db();
  const periods = (await Period.find().sort({ year: -1, month: -1 }).lean()) as PeriodLean[];

  if (!periods.length) {
    return (
      <div className="space-y-6">
        <PageHeader title="Satış Yönetimi" subtitle="Henüz dönem oluşturulmamış." />
        <p className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-400">
          İlk satış dönemini oluşturmak için yönetici panelinden dönem ekleyin. Sistem her ay için otomatik
          pazar dilimlerini oluşturacaktır.
        </p>
      </div>
    );
  }

  const years = Array.from(new Set(periods.map((period) => period.year))).sort((a, b) => b - a);
  const yearParam = ensureString(searchParams.year);
  const parsedYear = yearParam ? Number(yearParam) : years[0];
  const selectedYear = years.includes(parsedYear) ? parsedYear : years[0];

  const yearPeriods = periods
    .filter((period) => period.year === selectedYear)
    .sort((a, b) => a.month - b.month);

  const monthParam = ensureString(searchParams.month);
  const parsedMonth = monthParam ? Number(monthParam) : NaN;
  const selectedMonth = !Number.isNaN(parsedMonth) && yearPeriods.some((p) => p.month === parsedMonth)
    ? parsedMonth
    : null;

  const yearPeriodIds = yearPeriods.map((period) => period._id) as Types.ObjectId[];

  const aggregateDocs = yearPeriodIds.length
    ? await Entry.aggregate([
        { $match: { periodId: { $in: yearPeriodIds } } },
        {
          $group: {
            _id: { periodId: "$periodId", section: "$section" },
            adet: { $sum: "$adet" },
            ciro: { $sum: "$ciro" }
          }
        }
      ])
    : [];

  const sectionTotalsByPeriod = new Map<string, Record<SectionKey, SectionTotals>>();

  for (const doc of aggregateDocs) {
    const section = doc._id.section as SectionKey;
    if (section !== "C&P" && section !== "GAMING") continue;
    const periodId = (doc._id.periodId as Types.ObjectId).toString();
    const existing = sectionTotalsByPeriod.get(periodId) ?? zeroSectionTotals();
    existing[section] = { adet: doc.adet, ciro: doc.ciro };
    sectionTotalsByPeriod.set(periodId, existing);
  }

  const activePeriodIds = (selectedMonth
    ? yearPeriods.filter((period) => period.month === selectedMonth)
    : yearPeriods
  ).map((period) => period._id.toString());

  const totalsBySection: Record<SectionKey, SectionTotals> = {
    "C&P": { adet: 0, ciro: 0 },
    GAMING: { adet: 0, ciro: 0 }
  };

  for (const pid of activePeriodIds) {
    const sectionTotals = sectionTotalsByPeriod.get(pid) ?? zeroSectionTotals();
    totalsBySection["C&P"].adet += sectionTotals["C&P"].adet;
    totalsBySection["C&P"].ciro += sectionTotals["C&P"].ciro;
    totalsBySection.GAMING.adet += sectionTotals.GAMING.adet;
    totalsBySection.GAMING.ciro += sectionTotals.GAMING.ciro;
  }

  const overallTotals = {
    adet: totalsBySection["C&P"].adet + totalsBySection.GAMING.adet,
    ciro: totalsBySection["C&P"].ciro + totalsBySection.GAMING.ciro
  };

  const monthSummaries = yearPeriods.map((period) => {
    const pid = period._id.toString();
    const sectionTotals = sectionTotalsByPeriod.get(pid) ?? zeroSectionTotals();
    const overall = {
      adet: sectionTotals["C&P"].adet + sectionTotals.GAMING.adet,
      ciro: sectionTotals["C&P"].ciro + sectionTotals.GAMING.ciro
    };
    return { period, sectionTotals, overall };
  });

  const summaryCards = [
    { title: "Toplam Ciro", value: formatCurrency(overallTotals.ciro) },
    { title: "Toplam Adet", value: formatNumber(overallTotals.adet) },
    { title: "Gaming Ciro", value: formatCurrency(totalsBySection.GAMING.ciro) },
    { title: "Gaming Adet", value: formatNumber(totalsBySection.GAMING.adet) },
    { title: "C&P Ciro", value: formatCurrency(totalsBySection["C&P"].ciro) },
    { title: "C&P Adet", value: formatNumber(totalsBySection["C&P"].adet) }
  ];

  const buildHref = (year: number, month?: number) => {
    const params = new URLSearchParams();
    params.set("year", year.toString());
    if (month) params.set("month", padMonth(month));
    return `/sales?${params.toString()}`;
  };

  return (
    <div className="space-y-10">
      <PageHeader
        title="Satış Yönetimi"
        subtitle="Haftalık (pazar dahil) dilimleri ve aylık toplamları yönetin."
      />

      <section className="space-y-4">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Yıl</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {years.map((year) => {
              const href = buildHref(year, selectedMonth ?? undefined);
              const isActive = year === selectedYear;
              return (
                <Link
                  key={year}
                  href={href}
                  className={clsx(
                    "rounded-full border px-4 py-1 text-sm font-medium transition",
                    isActive
                      ? "border-brand-500/60 bg-brand-500/15 text-white"
                      : "border-slate-700 bg-slate-900/40 text-slate-300 hover:border-brand-500/40"
                  )}
                >
                  {year}
                </Link>
              );
            })}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Ay</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <Link
              href={buildHref(selectedYear)}
              className={clsx(
                "rounded-full border px-4 py-1 text-sm font-medium transition",
                selectedMonth === null
                  ? "border-brand-500/60 bg-brand-500/15 text-white"
                  : "border-slate-700 bg-slate-900/40 text-slate-300 hover:border-brand-500/40"
              )}
            >
              Tüm Aylar
            </Link>
            {monthSummaries.map(({ period }) => {
              const href = buildHref(period.year, period.month);
              const isActive = selectedMonth === period.month;
              return (
                <Link
                  key={`${period.year}-${period.month}`}
                  href={href}
                  className={clsx(
                    "rounded-full border px-4 py-1 text-sm font-medium transition",
                    isActive
                      ? "border-brand-500/60 bg-brand-500/15 text-white"
                      : "border-slate-700 bg-slate-900/40 text-slate-300 hover:border-brand-500/40"
                  )}
                >
                  {period.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {summaryCards.map((card) => (
          <Card key={card.title} className="border-white/10 bg-slate-900/70">
            <CardHeader>
              <CardTitle>{card.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold text-white">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          {selectedYear} yılı ay bazlı özet
        </h2>
        <div className="grid gap-4 lg:grid-cols-3">
          {monthSummaries.map(({ period, overall, sectionTotals }) => {
            const href = `/sales/${period.year}/${padMonth(period.month)}`;
            const isActive = selectedMonth === period.month;
            return (
              <Link
                key={href}
                href={href}
                className={clsx(
                  "rounded-2xl border p-5 transition",
                  isActive
                    ? "border-brand-500/60 bg-brand-500/15 shadow-lg shadow-brand-500/10"
                    : "border-slate-800 bg-slate-900/60 hover:border-brand-500/40"
                )}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">{period.label}</p>
                    <p className="text-xs text-slate-400">{formatNumber(overall.adet)} adet • {formatCurrency(overall.ciro)}</p>
                  </div>
                  {isActive && <Badge tone="success">Seçili</Badge>}
                </div>
                <div className="mt-4 space-y-2 text-xs text-slate-400">
                  <p>
                    C&P: {formatNumber(sectionTotals["C&P"].adet)} adet • {formatCurrency(sectionTotals["C&P"].ciro)}
                  </p>
                  <p>
                    Gaming: {formatNumber(sectionTotals.GAMING.adet)} adet • {formatCurrency(sectionTotals.GAMING.ciro)}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

