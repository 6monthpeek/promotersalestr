"use client";

import { useState } from "react";

interface SegmentView {
  id: string;
  name: string;
  code: string;
  section: "C&P" | "GAMING" | "MARKET";
  type: "product" | "market-share";
}

export default function SegmentManager({ segments }: { segments: SegmentView[] }) {
  const [items, setItems] = useState(segments);
  const [form, setForm] = useState({ name: "", code: "", section: "C&P" as SegmentView["section"], type: "product" as SegmentView["type"] });
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/segments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    setSaving(false);
    if (!res.ok) {
      alert("Segment kaydedilemedi");
      return;
    }
    const payload = await res.json();
    setItems((prev) => [...prev, { id: payload.id, ...form }]);
    setForm({ name: "", code: "", section: "C&P", type: "product" });
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 md:grid-cols-5">
        <div className="md:col-span-2">
          <label className="text-xs uppercase tracking-wide text-slate-400">Segment Adı</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wide text-slate-400">Kod</label>
          <input
            required
            value={form.code}
            onChange={(e) => setForm((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))}
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wide text-slate-400">Bölüm</label>
          <select
            value={form.section}
            onChange={(e) => setForm((prev) => ({ ...prev, section: e.target.value as SegmentView["section"] }))}
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
          >
            <option value="C&P">C&P</option>
            <option value="GAMING">GAMING</option>
            <option value="MARKET">MARKET</option>
          </select>
        </div>
        <div>
          <label className="text-xs uppercase tracking-wide text-slate-400">Tip</label>
          <select
            value={form.type}
            onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value as SegmentView["type"] }))}
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
          >
            <option value="product">Ürün</option>
            <option value="market-share">Pazar Payı</option>
          </select>
        </div>
        <div className="md:col-span-5 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700"
          >
            {saving ? "Kaydediliyor..." : "Segment Ekle"}
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full min-w-[680px] divide-y divide-slate-800">
          <thead className="bg-slate-900">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Ad</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Kod</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Bölüm</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Tip</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {items.map((segment) => (
              <tr key={segment.id}>
                <td className="px-4 py-2 text-sm text-white">{segment.name}</td>
                <td className="px-4 py-2 text-sm text-slate-300">{segment.code}</td>
                <td className="px-4 py-2 text-sm text-slate-300">{segment.section}</td>
                <td className="px-4 py-2 text-sm text-slate-300">{segment.type}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
