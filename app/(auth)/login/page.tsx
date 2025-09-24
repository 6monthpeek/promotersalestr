'use client';

export const dynamic = "force-dynamic";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const error = params.get("error");
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await signIn("credentials", {
      redirect: false,
      username: form.username,
      password: form.password,
      callbackUrl: "/dashboard"
    });
    setLoading(false);
    if (res?.error) {
      alert("Giris basarisiz");
      return;
    }
    router.push("/dashboard");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900">
      <form onSubmit={submit} className="w-full max-w-md space-y-6 rounded-2xl bg-slate-950 p-10 shadow-lg shadow-slate-900/60">
        <div>
          <h1 className="text-2xl font-semibold text-white">Logitech Lighthouse</h1>
          <p className="mt-1 text-sm text-slate-400">Satis analitigi portalina giris yapin.</p>
        </div>
        {error && <p className="text-sm text-red-400">Giris hatasi: {error}</p>}
        <div className="space-y-4">
          <div>
            <label className="text-sm text-slate-400">Kullanici Adi</label>
            <input
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-slate-500 focus:outline-none"
              value={form.username}
              onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="text-sm text-slate-400">Sifre</label>
            <input
              type="password"
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-slate-500 focus:outline-none"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              required
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-sky-500 py-2 text-sm font-semibold text-slate-900 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700"
        >
          {loading ? "Giris yapiliyor..." : "Giris Yap"}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-slate-900 text-slate-400">Yukleniyor...</div>}>
      <LoginForm />
    </Suspense>
  );
}
