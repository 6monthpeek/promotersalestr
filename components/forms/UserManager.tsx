"use client";

import { useState } from "react";

interface UserView {
  id: string;
  username: string;
  role: "admin" | "analyst";
  active: boolean;
  createdAt: string;
}

export default function UserManager({ users }: { users: UserView[] }) {
  const [items, setItems] = useState(users);
  const [form, setForm] = useState({ username: "", password: "", role: "analyst" as "analyst" | "admin" });
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    setSaving(false);
    if (!res.ok) {
      alert("Kullanıcı oluşturulamadı");
      return;
    }
    const payload = await res.json();
    setItems((prev) => [
      ...prev,
      {
        id: payload.id,
        username: form.username,
        role: form.role,
        active: true,
        createdAt: new Date().toISOString()
      }
    ]);
    setForm({ username: "", password: "", role: "analyst" });
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 md:grid-cols-4">
        <div>
          <label className="text-xs uppercase tracking-wide text-slate-400">Kullanıcı Adı</label>
          <input
            required
            value={form.username}
            onChange={(e) => setForm((prev) => ({ ...prev, username: e.target.value }))}
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wide text-slate-400">Şifre</label>
          <input
            required
            type="password"
            value={form.password}
            onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wide text-slate-400">Rol</label>
          <select
            value={form.role}
            onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value as "analyst" | "admin" }))}
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
          >
            <option value="analyst">Analist</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div className="flex items-end justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700"
          >
            {saving ? "Kaydediliyor..." : "Kullanıcı Ekle"}
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full min-w-[520px] divide-y divide-slate-800">
          <thead className="bg-slate-900">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Kullanıcı</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Rol</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Durum</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Oluşturma</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {items.map((user) => (
              <tr key={user.id}>
                <td className="px-4 py-2 text-sm text-white">{user.username}</td>
                <td className="px-4 py-2 text-sm text-slate-300">{user.role}</td>
                <td className="px-4 py-2 text-sm text-slate-300">{user.active ? "Aktif" : "Pasif"}</td>
                <td className="px-4 py-2 text-sm text-slate-300">{new Date(user.createdAt).toLocaleDateString("tr-TR")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
