"use client";

import { useState } from "react";

interface Brand {
  id: string;
  name: string;
  colorHex: string;
  active: boolean;
}

export default function BrandManager({ brands }: { brands: Brand[] }) {
  const [items, setItems] = useState(brands);
  const [form, setForm] = useState({ name: "", colorHex: "#0066CC" });
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/brands", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    setSaving(false);
    if (!res.ok) {
      alert("Marka kaydedilemedi");
      return;
    }
    const payload = await res.json();
    setItems((prev) => [...prev, { id: payload.id, name: form.name, colorHex: form.colorHex, active: true }]);
    setForm({ name: "", colorHex: "#0066CC" });
  };

  const updateColor = async (id: string, colorHex: string) => {
    await fetch(`/api/brands/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ colorHex })
    });
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, colorHex } : item)));
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <label className="text-xs uppercase tracking-wide text-slate-400">Marka Adı</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wide text-slate-400">Renk</label>
          <input
            type="color"
            value={form.colorHex}
            onChange={(e) => setForm((prev) => ({ ...prev, colorHex: e.target.value.toUpperCase() }))}
            className="mt-1 h-10 w-full rounded-md border border-slate-700 bg-slate-900"
          />
        </div>
        <div className="md:col-span-3 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700"
          >
            {saving ? "Kaydediliyor..." : "Marka Ekle"}
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full min-w-[480px] divide-y divide-slate-800">
          <thead className="bg-slate-900">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Marka</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Renk</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {items.map((brand) => (
              <tr key={brand.id}>
                <td className="px-4 py-2 text-sm text-white">{brand.name}</td>
                <td className="px-4 py-2">
                  <div className="flex items-center gap-3">
                    <span className="inline-block h-6 w-6 rounded-full border border-slate-700" style={{ backgroundColor: brand.colorHex }} />
                    <input
                      type="color"
                      value={brand.colorHex}
                      onChange={(e) => updateColor(brand.id, e.target.value.toUpperCase())}
                      className="h-10 w-16 rounded-md border border-slate-700 bg-slate-900"
                    />
                    <span className="text-sm text-slate-400">{brand.colorHex}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
