"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";

const now = new Date();
const CURRENT_YEAR = now.getFullYear();
const CURRENT_MONTH = now.getMonth() + 1;

const formatMonth = (value: number) => value.toString().padStart(2, "0");

const DEFAULT_MIN_YEAR = 2018;
const DEFAULT_MAX_YEAR = 2100;

const mapRows = (rows: any[]) =>
  rows.map((row) => ({
    id: (row._id ?? row.id)?.toString(),
    label: row.label as string,
    year: row.year as number,
    month: row.month as number,
    description: row.description as string | undefined,
    createdAt: row.createdAt as string | undefined
  }));

const buildDefaultLabel = (year: number, month: number) => `${year}-${formatMonth(month)} Satış Dönemi`;

type PeriodItem = ReturnType<typeof mapRows>[number];

type FormState = {
  year: string;
  month: string;
  label: string;
  description: string;
};

export default function PeriodManager() {
  const [items, setItems] = useState<PeriodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [autoGenerateSlices, setAutoGenerateSlices] = useState(true);
  const [form, setForm] = useState<FormState>({
    year: CURRENT_YEAR.toString(),
    month: CURRENT_MONTH.toString(),
    label: "",
    description: ""
  });

  const numericYear = Number(form.year);
  const numericMonth = Number(form.month);

  const alreadyCreated = useMemo(
    () => items.some((item) => item.year === numericYear && item.month === numericMonth),
    [items, numericYear, numericMonth]
  );

  const fetchPeriods = async () => {
    const res = await fetch("/api/periods");
    if (!res.ok) throw new Error("Periods could not be loaded");
    const payload = await res.json();
    return mapRows(payload.rows ?? []);
  };

  useEffect(() => {
    fetchPeriods()
      .then((rows) => setItems(rows))
      .catch(() => setError("Dönemler yüklenemedi"))
      .finally(() => setLoading(false));
  }, []);

  const handleTextChange = (field: keyof FormState) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
    };

  const handleSelectChange = (field: "year" | "month") =>
    (event: ChangeEvent<HTMLSelectElement>) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
      setSuccess(null);
      setError(null);
    };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const parsedYear = Number(form.year);
    const parsedMonth = Number(form.month);

    if (!Number.isInteger(parsedYear) || parsedYear < DEFAULT_MIN_YEAR || parsedYear > DEFAULT_MAX_YEAR) {
      setError("Geçerli bir yıl seçin (2018-2100)");
      return;
    }
    if (!Number.isInteger(parsedMonth) || parsedMonth < 1 || parsedMonth > 12) {
      setError("Geçerli bir ay seçin");
      return;
    }
    if (alreadyCreated) {
      setError("Bu ay için dönem zaten mevcut");
      return;
    }

    const trimmedLabel = form.label.trim();
    const body = {
      year: parsedYear,
      month: parsedMonth,
      label: trimmedLabel || buildDefaultLabel(parsedYear, parsedMonth),
      description: form.description.trim() || undefined,
      autoGenerateSlices
    };

    setSubmitting(true);
    try {
      const res = await fetch("/api/periods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error((payload as any).error || "Dönem oluşturulamadı");
      }
      setSuccess("Dönem oluşturuldu.");
      setForm((prev) => ({ ...prev, label: "", description: "" }));
      const rows = await fetchPeriods().catch(() => items);
      setItems(rows);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Dönem oluşturulamadı";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const selectableYears = useMemo(() => {
    const existingYears = Array.from(new Set(items.map((item) => item.year)));
    const base = new Set<number>([numericYear || CURRENT_YEAR]);
    existingYears.forEach((year) => base.add(year));
    const min = Math.min(...Array.from(base.values()), CURRENT_YEAR - 3, DEFAULT_MIN_YEAR);
    const max = Math.max(...Array.from(base.values()), CURRENT_YEAR + 3, DEFAULT_MIN_YEAR + 5);
    const result: number[] = [];
    for (let i = min; i <= Math.min(max, DEFAULT_MAX_YEAR); i += 1) {
      result.push(i);
    }
    return result;
  }, [items, numericYear]);

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-xs uppercase tracking-wide text-slate-400">Yıl</label>
            <select
              value={form.year}
              onChange={handleSelectChange("year")}
              className="mt-1 w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            >
              {selectableYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs uppercase tracking-wide text-slate-400">Ay</label>
            <select
              value={form.month}
              onChange={handleSelectChange("month")}
              className="mt-1 w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            >
              {Array.from({ length: 12 }, (_, index) => index + 1).map((monthValue) => (
                <option key={monthValue} value={monthValue}>
                  {formatMonth(monthValue)}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="text-xs uppercase tracking-wide text-slate-400">Etiket</label>
            <input
              value={form.label}
              placeholder={buildDefaultLabel(numericYear, numericMonth)}
              onChange={handleTextChange("label")}
              className="mt-1 w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs uppercase tracking-wide text-slate-400">Açıklama (opsiyonel)</label>
            <textarea
              value={form.description}
              onChange={handleTextChange("description")}
              rows={3}
              className="mt-1 w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            />
          </div>
        </div>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <label className="flex items-center gap-2 text-sm text-slate-200">
            <input
              type="checkbox"
              checked={autoGenerateSlices}
              onChange={(event) => setAutoGenerateSlices(event.target.checked)}
              className="h-4 w-4 rounded border border-slate-700 bg-slate-900 text-brand-500"
            />
            Otomatik haftalık dilimleri oluştur
          </label>
          <button
            type="submit"
            disabled={submitting || alreadyCreated}
            className="rounded-md bg-brand-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-brand-400 disabled:cursor-not-allowed disabled:bg-slate-700"
          >
            {alreadyCreated ? "Bu dönem mevcut" : submitting ? "Oluşturuluyor..." : "Dönem Oluştur"}
          </button>
        </div>
        {error && (
          <p className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</p>
        )}
        {success && (
          <p className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">{success}</p>
        )}
      </form>

      <section className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full min-w-[480px] divide-y divide-slate-800">
          <thead className="bg-slate-900">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">Yıl</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">Ay</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">Etiket</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">Açıklama</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">Oluşturma</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-400">Yükleniyor...</td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-400">Henüz dönem oluşturulmadı.</td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-2 text-sm text-white">{item.year}</td>
                  <td className="px-4 py-2 text-sm text-white">{formatMonth(item.month)}</td>
                  <td className="px-4 py-2 text-sm text-white">{item.label}</td>
                  <td className="px-4 py-2 text-sm text-slate-300">{item.description || "-"}</td>
                  <td className="px-4 py-2 text-sm text-slate-300">
                    {item.createdAt ? new Date(item.createdAt).toLocaleString("tr-TR") : "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
