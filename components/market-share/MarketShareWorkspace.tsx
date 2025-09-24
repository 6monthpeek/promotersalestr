"use client";

import { useEffect, useMemo, useState } from "react";
import Tabs from "@/components/ui/Tabs";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import PageHeader from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Skeleton from "@/components/ui/Skeleton";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";

type WorkspaceData = {
  periods: Array<{ id: string; label: string; year: number; month: number }>;
  slices: Array<{ id: string; label: string; order: number; type: string; start: string; end: string }>;
  segments: Array<{ id: string; name: string }>;
  brands: Array<{ id: string; name: string; colorHex: string }>;
};

type EntryMatrix = Record<string, Record<string, { adet: number; ciro: number }>>; // segment -> brand

type SlicePayload = {
  _id?: { toString(): string };
  id?: string;
  label: string;
  order: number;
  type: string;
  start: string;
  end: string;
};

export default function MarketShareWorkspace({ data }: { data: WorkspaceData }) {
  const [periodId, setPeriodId] = useState<string>(data.periods[0]?.id ?? "");
  const [slices, setSlices] = useState<WorkspaceData["slices"]>(data.slices);
  const [sliceId, setSliceId] = useState<string>(data.slices[0]?.id ?? "");
  const [matrix, setMatrix] = useState<EntryMatrix>({});
  const [saving, setSaving] = useState(false);
  const [summary, setSummary] = useState<any>(null);
  const [loadingMatrix, setLoadingMatrix] = useState(false);

  useEffect(() => {
    if (!periodId) return;
    fetch(`/api/periods/${periodId}/slices`)
      .then((res) => res.json())
      .then((payload) => {
        const rawSlices = (payload.slices ?? []) as SlicePayload[];
        const nextSlices: WorkspaceData["slices"] = rawSlices.map((slice) => ({
          id: slice._id ? slice._id.toString() : slice.id ?? "",
          label: slice.label,
          order: slice.order,
          type: slice.type,
          start: slice.start,
          end: slice.end
        }));
        setSlices(nextSlices);
        if (nextSlices.length > 0) {
          setSliceId((prev) => prev && nextSlices.some((slice) => slice.id === prev) ? prev : nextSlices[0].id);
        }
      });
  }, [periodId]);

  useEffect(() => {
    if (!sliceId) return;
    setLoadingMatrix(true);
    fetch(`/api/market-share/${sliceId}`)
      .then((res) => res.json())
      .then((payload) => {
        const next: EntryMatrix = {};
        for (const entry of payload.entries ?? []) {
          const segmentId = entry.segmentId._id || entry.segmentId;
          const brandId = entry.brandId._id || entry.brandId;
          next[segmentId] = next[segmentId] || {};
          next[segmentId][brandId] = {
            adet: entry.adet,
            ciro: entry.ciro
          };
        }
        setMatrix(next);
      })
      .finally(() => setLoadingMatrix(false));
  }, [sliceId]);

  useEffect(() => {
    if (!sliceId) return;
    fetch(`/api/market-share/summary?sliceId=${sliceId}`)
      .then((res) => res.json())
      .then(setSummary);
  }, [sliceId]);

  const setValue = (segmentId: string, brandId: string, field: "adet" | "ciro", value: number) => {
    setMatrix((prev) => {
      const clone = { ...prev };
      clone[segmentId] = { ...(clone[segmentId] || {}) };
      const existing = clone[segmentId][brandId] || { adet: 0, ciro: 0 };
      clone[segmentId][brandId] = {
        adet: field === "adet" ? value : existing.adet,
        ciro: field === "ciro" ? value : existing.ciro
      };
      return clone;
    });
  };

  const totals = useMemo(() => {
    const result: Record<string, { adet: number; ciro: number }> = {};
    for (const segment of data.segments) {
      const byBrand = matrix[segment.id] || {};
      result[segment.id] = Object.values(byBrand).reduce(
        (acc, value) => {
          acc.adet += value.adet;
          acc.ciro += value.ciro;
          return acc;
        },
        { adet: 0, ciro: 0 }
      );
    }
    return result;
  }, [matrix, data.segments]);

  const save = async () => {
    if (!sliceId) return;
    setSaving(true);
    const entries: Array<{ segmentId: string; brandId: string; adet: number; ciro: number }> = [];
    for (const segment of data.segments) {
      const byBrand = matrix[segment.id] || {};
      for (const brand of data.brands) {
        const value = byBrand[brand.id];
        if (!value) continue;
        entries.push({ segmentId: segment.id, brandId: brand.id, adet: value.adet, ciro: value.ciro });
      }
    }
    await fetch(`/api/market-share/${sliceId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entries })
    });
    setSaving(false);
    fetch(`/api/market-share/summary?sliceId=${sliceId}`)
      .then((res) => res.json())
      .then(setSummary);
  };

  const chartData = useMemo(() => {
    if (!summary?.brandSummaries) return [];
    return summary.brandSummaries.map((row: any) => ({
      name: row.brand.name,
      value: row.totals.ciro,
      color: row.brand.colorHex
    })) as WorkspaceData["slices"];
  }, [summary]);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Rakip Verileri"
        subtitle="Gaming segmentindeki pazar payı hareketlerini yönetin"
        actions={
          <Button onClick={save} loading={saving}>
            Değişiklikleri Kaydet
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-4">
        <Select
          value={periodId}
          onChange={(e) => setPeriodId(e.target.value)}
          className="w-64"
          label="Dönem"
        >
          {data.periods.map((period) => (
            <option key={period.id} value={period.id}>
              {period.label}
            </option>
          ))}
        </Select>
        <Tabs
          value={sliceId}
          onChange={setSliceId}
          options={slices.map((slice) => ({
            value: slice.id,
            label: slice.label,
            badge: slice.type === "monthly_total" ? "TOPLAM" : `Hafta ${slice.order}`
          }))}
        />
        <Badge tone="default" className="ml-auto">Grafikler dilim bazlı güncellenir</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr,1fr]">
        <Card className="border-white/10 bg-slate-900/70">
          <CardHeader>
            <CardTitle>Segment Bazlı Girişler</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loadingMatrix ? (
              <div className="space-y-4">
                {Array.from({ length: data.segments.length || 3 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-40 w-full" />
                ))}
              </div>
            ) : (
              data.segments.map((segment) => (
                <div key={segment.id} className="rounded-xl border border-white/5 bg-slate-900/60">
                  <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-white">{segment.name}</p>
                      <p className="text-xs text-slate-400">Marka bazlı adet/ciro girişlerini girin</p>
                    </div>
                    <div className="text-right text-xs text-slate-400">
                      <p className="font-semibold text-slate-200">{totals[segment.id]?.adet.toLocaleString("tr-TR") ?? 0} adet</p>
                      <p>₺{totals[segment.id]?.ciro.toLocaleString("tr-TR") ?? 0}</p>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] divide-y divide-white/5 text-sm">
                      <thead className="bg-white/5 text-xs uppercase tracking-wide text-slate-400">
                        <tr>
                          <th className="px-4 py-2 text-left">Marka</th>
                          <th className="px-4 py-2 text-right">Adet</th>
                          <th className="px-4 py-2 text-right">Ciro</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {data.brands.map((brand) => {
                          const value = matrix[segment.id]?.[brand.id] || { adet: 0, ciro: 0 };
                          return (
                            <tr key={brand.id} className="transition hover:bg-white/5">
                              <td className="px-4 py-2 text-white">
                                <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: brand.colorHex }} />
                                {brand.name}
                              </td>
                              <td className="px-4 py-2 text-right">
                                <Input
                                  type="number"
                                  min={0}
                                  value={value.adet}
                                  onChange={(e) => setValue(segment.id, brand.id, "adet", Number(e.target.value) || 0)}
                                  className="ml-auto w-24"
                                />
                              </td>
                              <td className="px-4 py-2 text-right">
                                <Input
                                  type="number"
                                  min={0}
                                  step={0.01}
                                  value={value.ciro}
                                  onChange={(e) => setValue(segment.id, brand.id, "ciro", Number(e.target.value) || 0)}
                                  className="ml-auto w-28"
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-brand-500/30 bg-brand-500/10">
          <CardHeader className="items-start">
            <CardTitle>Pazar Payı Haritası</CardTitle>
            <Badge tone="success">Ciro bazlı</Badge>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={chartData} dataKey="value" nameKey="name" outerRadius={120} label>
                    {chartData.map((entry: any) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => value.toLocaleString("tr-TR", { style: "currency", currency: "TRY" })} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {summary?.brandSummaries && (
              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[520px] divide-y divide-white/5 text-sm">
                  <thead className="bg-white/5 text-xs uppercase tracking-wide text-slate-400">
                    <tr>
                      <th className="px-4 py-2 text-left">Marka</th>
                      <th className="px-4 py-2 text-right">Toplam Adet</th>
                      <th className="px-4 py-2 text-right">Toplam Ciro</th>
                      <th className="px-4 py-2 text-right">Pazar Payı (Adet)</th>
                      <th className="px-4 py-2 text-right">Pazar Payı (Ciro)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {summary.brandSummaries.map((row: any) => (
                      <tr key={row.brand._id || row.brand.id}>
                        <td className="px-4 py-2 text-white">{row.brand.name}</td>
                        <td className="px-4 py-2 text-right text-slate-200">{row.totals.adet.toLocaleString("tr-TR")}</td>
                        <td className="px-4 py-2 text-right text-slate-200">₺{row.totals.ciro.toLocaleString("tr-TR")}</td>
                        <td className="px-4 py-2 text-right text-slate-400">{(row.adetShare * 100).toFixed(2)}%</td>
                        <td className="px-4 py-2 text-right text-slate-400">{(row.ciroShare * 100).toFixed(2)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

