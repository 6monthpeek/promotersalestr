"use client";

import { useEffect, useMemo, useState } from "react";
import Tabs from "@/components/ui/Tabs";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Badge from "@/components/ui/Badge";
import Skeleton from "@/components/ui/Skeleton";
import PageHeader from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

type SliceView = {
  id: string;
  label: string;
  order: number;
  type: "weekly_cumulative" | "monthly_total";
  start: string;
  end: string;
};

type CategoryView = {
  id: string;
  name: string;
  section: "C&P" | "GAMING";
  segmentId: string;
  segmentName: string;
  malKodu: string;
};

type BrandView = {
  id: string;
  name: string;
  colorHex: string;
};

type SalesWorkspaceProps = {
  data: {
    period: { id: string; label: string; year: number; month: number };
    slices: SliceView[];
    categories: CategoryView[];
    segments: Array<{ id: string; name: string; section: string }>;
    brands: BrandView[];
  };
};

type EntryState = Record<string, { adet: number; ciro: number }>;

type SectionKey = "C&P" | "GAMING";

const SECTION_ORDER: Record<SectionKey, number> = { "C&P": 0, GAMING: 1 };
const SECTION_TITLES: Record<SectionKey, string> = {
  "C&P": "C&P Segmenti",
  GAMING: "Gaming Segmenti"
};
const SECTION_DESCRIPTIONS: Record<SectionKey, string> = {
  "C&P": "Klasik aksesuarlar ve ofis portföyü",
  GAMING: "Rekabet yoğun gaming portföyü"
};

function formatCurrency(value: number) {
  return `₺${value.toLocaleString("tr-TR", { minimumFractionDigits: 0 })}`;
}

export default function SalesWorkspace({ data }: SalesWorkspaceProps) {
  const [selectedSliceId, setSelectedSliceId] = useState<string>(data.slices[0]?.id ?? "");
  const [entries, setEntries] = useState<EntryState>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const defaultBrand = useMemo(
    () => data.brands.find((brand) => /logitech/i.test(brand.name)) ?? data.brands[0],
    [data.brands]
  );
  const activeSlice = useMemo(
    () => data.slices.find((slice) => slice.id === selectedSliceId),
    [data.slices, selectedSliceId]
  );

  const categoryRows = useMemo(() => {
    return [...data.categories].sort((a, b) => {
      const sectionDiff = SECTION_ORDER[a.section] - SECTION_ORDER[b.section];
      if (sectionDiff !== 0) return sectionDiff;
      return a.name.localeCompare(b.name, "tr");
    });
  }, [data.categories]);

  useEffect(() => {
    if (!selectedSliceId) return;
    setLoading(true);
    fetch(`/api/slices/${selectedSliceId}/entries`)
      .then((res) => res.json())
      .then((payload) => {
        const next: EntryState = {};
        for (const entry of payload.entries ?? []) {
          const brandId = entry.brandId?._id ? String(entry.brandId._id) : String(entry.brandId);
          if (defaultBrand && brandId !== defaultBrand.id) continue;
          const categoryId = entry.categoryId?._id ? String(entry.categoryId._id) : String(entry.categoryId);
          next[categoryId] = {
            adet: entry.adet,
            ciro: entry.ciro
          };
        }
        setEntries(next);
      })
      .finally(() => setLoading(false));
  }, [selectedSliceId, defaultBrand?.id]);

  const handleChange = (categoryId: string, field: "adet" | "ciro", value: number) => {
    setEntries((prev) => ({
      ...prev,
      [categoryId]: {
        adet: field === "adet" ? value : prev[categoryId]?.adet ?? 0,
        ciro: field === "ciro" ? value : prev[categoryId]?.ciro ?? 0
      }
    }));
  };

  const sectionSummaries = useMemo(() => {
    const base: Record<SectionKey, { adet: number; ciro: number }> = {
      "C&P": { adet: 0, ciro: 0 },
      GAMING: { adet: 0, ciro: 0 }
    };
    categoryRows.forEach((category) => {
      const value = entries[category.id] || { adet: 0, ciro: 0 };
      base[category.section].adet += value.adet;
      base[category.section].ciro += value.ciro;
    });
    return base;
  }, [categoryRows, entries]);

  const totals = useMemo(() => {
    return Object.values(entries).reduce(
      (acc, entry) => {
        acc.adet += entry.adet;
        acc.ciro += entry.ciro;
        return acc;
      },
      { adet: 0, ciro: 0 }
    );
  }, [entries]);

  const save = async () => {
    if (!defaultBrand || !selectedSliceId) return;
    setSaving(true);
    try {
      const payload = {
        entries: categoryRows.map((category) => {
          const value = entries[category.id] || { adet: 0, ciro: 0 };
          return {
            categoryId: category.id,
            segmentId: category.segmentId,
            section: category.section,
            brandId: defaultBrand.id,
            adet: value.adet,
            ciro: value.ciro
          };
        })
      };
      await fetch(`/api/slices/${selectedSliceId}/entries`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title={data.period.label}
        subtitle={
          activeSlice
            ? `${activeSlice.label} • ${new Date(activeSlice.start).toLocaleDateString("tr-TR")} - ${new Date(activeSlice.end).toLocaleDateString("tr-TR")}`
            : "Dilimi seçerek ilerleyin"
        }
        actions={
          <Button onClick={save} loading={saving}>
            Verileri Kaydet
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-4">
        <Tabs
          value={selectedSliceId}
          onChange={setSelectedSliceId}
          options={data.slices.map((slice) => ({
            value: slice.id,
            label: slice.label,
            badge: slice.type === "monthly_total" ? "TOPLAM" : `Hafta ${slice.order}`
          }))}
        />
        <Badge tone="default" className="ml-auto">
          {defaultBrand ? `${defaultBrand.name} varsayılan marka` : "Marka seçilmedi"}
        </Badge>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : (
        <Card className="border-white/10 bg-slate-900/70">
          <CardHeader className="items-start">
            <div>
              <CardTitle>Satış Girdileri</CardTitle>
              <p className="mt-1 text-sm text-slate-400">Bölüm, kategori ve Mediamarkt mal kodu bazlı satış değerlerini girin.</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-3 md:grid-cols-2">
              {(Object.keys(sectionSummaries) as SectionKey[]).map((sectionKey) => (
                <div key={sectionKey} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
                  <div>
                    <p className="font-semibold text-white">{SECTION_TITLES[sectionKey]}</p>
                    <p className="text-xs text-slate-400">{SECTION_DESCRIPTIONS[sectionKey]}</p>
                  </div>
                  <div className="text-right text-xs text-slate-400">
                    <p>{sectionSummaries[sectionKey].adet.toLocaleString("tr-TR")} adet</p>
                    <p>{formatCurrency(sectionSummaries[sectionKey].ciro)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] divide-y divide-white/5 text-sm">
                <thead>
                  <tr className="bg-white/5 text-xs uppercase tracking-wide text-slate-400">
                    <th className="px-4 py-3 text-left">Bölüm</th>
                    <th className="px-4 py-3 text-left">Kategori</th>
                    <th className="px-4 py-3 text-left">Kategori Kodu</th>
                    <th className="px-4 py-3 text-right">Adet Satış</th>
                    <th className="px-4 py-3 text-right">Ciro Satış</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {categoryRows.map((category) => {
                    const value = entries[category.id] || { adet: 0, ciro: 0 };
                    return (
                      <tr key={category.id} className="transition hover:bg-white/5">
                        <td className="px-4 py-3 text-slate-300">{category.section === "C&P" ? "C&P" : "GAMING"}</td>
                        <td className="px-4 py-3 text-white">{category.name}</td>
                        <td className="px-4 py-3 text-slate-300">{category.malKodu}</td>
                        <td className="px-4 py-3 text-right">
                          <Input
                            type="number"
                            min={0}
                            value={value.adet}
                            onChange={(e) => handleChange(category.id, "adet", Number(e.target.value) || 0)}
                            className="ml-auto w-28"
                          />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Input
                            type="number"
                            min={0}
                            step={0.01}
                            value={value.ciro}
                            onChange={(e) => handleChange(category.id, "ciro", Number(e.target.value) || 0)}
                            className="ml-auto w-32"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-brand-500/20 bg-brand-500/10">
        <CardHeader className="items-start">
          <CardTitle>Genel Toplam</CardTitle>
          <Badge tone="success">Kümülatif</Badge>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-6 text-sm text-slate-200">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">Toplam Adet</p>
            <p className="mt-1 text-xl font-semibold text-white">{totals.adet.toLocaleString("tr-TR")}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">Toplam Ciro</p>
            <p className="mt-1 text-xl font-semibold text-white">{formatCurrency(totals.ciro)}</p>
          </div>
          <p className="max-w-xl text-xs text-slate-400">
            Kaydet butonuna bastığınızda yalnızca varsayılan marka (<strong>{defaultBrand?.name}</strong>) için değerler güncellenir. Diğer markalar rakip verileri ekranından yönetilir.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
