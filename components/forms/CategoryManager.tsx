"use client";

import { useEffect, useMemo, useState } from "react";

interface Segment {
  id: string;
  name: string;
  section: "C&P" | "GAMING" | "MARKET";
}

interface Category {
  id: string;
  name: string;
  section: "C&P" | "GAMING";
  segmentId: string;
  segmentName: string;
  malKodu: string;
  active: boolean;
}

interface CategoryManagerProps {
  categories: Category[];
  segments: Segment[];
}

function getDefaultSegmentId(segments: Segment[], section: "C&P" | "GAMING"): string {
  const match = segments.find((segment) => segment.section === section);
  return match?.id ?? segments[0]?.id ?? "";
}

export default function CategoryManager({ categories, segments }: CategoryManagerProps) {
  const [items, setItems] = useState(() => categories.filter((category) => category.active));
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const initialSegmentId = useMemo(() => getDefaultSegmentId(segments, "C&P"), [segments]);
  const [form, setForm] = useState({
    name: "",
    section: "C&P" as "C&P" | "GAMING",
    segmentId: initialSegmentId,
    malKodu: ""
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm((prev) => {
      const valid = segments.some((segment) => segment.id === prev.segmentId);
      if (valid) return prev;
      return { ...prev, segmentId: getDefaultSegmentId(segments, prev.section) };
    });
  }, [segments]);

  useEffect(() => {
    setItems(categories.filter((category) => category.active));
  }, [categories]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    const response = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    setSaving(false);
    if (!response.ok) {
      alert("Kategori kaydedilemedi");
      return;
    }
    const payload = await response.json();
    const segmentName = segments.find((segment) => segment.id === form.segmentId)?.name ?? "";
    setItems((prev) => [
      ...prev,
      {
        id: payload.id,
        name: form.name,
        section: form.section,
        segmentId: form.segmentId,
        segmentName,
        malKodu: form.malKodu,
        active: true
      }
    ]);
    setForm({
      name: "",
      section: "C&P",
      segmentId: getDefaultSegmentId(segments, "C&P"),
      malKodu: ""
    });
  };

  const remove = async (id: string) => {
    if (deletingId) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      if (!res.ok) {
        throw new Error("Kategori silinemedi");
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      alert(error instanceof Error ? error.message : "Kategori silinemedi");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <label className="text-xs uppercase tracking-wide text-slate-400">Kategori Adı</label>
          <input
            required
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wide text-slate-400">Bölüm</label>
          <select
            value={form.section}
            onChange={(event) => {
              const section = event.target.value as "C&P" | "GAMING";
              setForm((prev) => ({
                ...prev,
                section,
                segmentId: getDefaultSegmentId(segments, section)
              }));
            }}
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
          >
            <option value="C&P">C&P</option>
            <option value="GAMING">GAMING</option>
          </select>
        </div>
        <div>
          <label className="text-xs uppercase tracking-wide text-slate-400">Kategori Kodu</label>
          <input
            required
            value={form.malKodu}
            onChange={(event) => setForm((prev) => ({ ...prev, malKodu: event.target.value }))}
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
          />
        </div>
        <div className="md:col-span-4 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700"
          >
            {saving ? "Kaydediliyor..." : "Kategori Ekle"}
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full min-w-[760px] divide-y divide-slate-800">
          <thead className="bg-slate-900">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Bölüm</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Kategori Adı</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Kategori Kodu</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Segment</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Durum</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-sm text-slate-400">
                  Aktif kategori bulunmuyor.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-2 text-sm text-slate-300">{item.section}</td>
                  <td className="px-4 py-2 text-sm text-white">{item.name}</td>
                  <td className="px-4 py-2 text-sm text-slate-300">{item.malKodu}</td>
                  <td className="px-4 py-2 text-sm text-slate-300">{item.segmentName}</td>
                  <td className="px-4 py-2 text-sm text-emerald-200">Aktif</td>
                  <td className="px-4 py-2 text-sm">
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      disabled={deletingId === item.id}
                      className="rounded-md border border-red-500/50 px-3 py-1 text-xs font-semibold text-red-200 transition hover:border-red-400 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deletingId === item.id ? "Siliniyor..." : "Sil"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
