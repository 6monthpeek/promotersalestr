"use client";

import { signOut } from "next-auth/react";
import Button from "@/components/ui/Button";

interface TopbarProps {
  user?: { name?: string | null; role?: string | null } | null;
}

export default function Topbar({ user }: TopbarProps) {
  return (
    <header className="z-10 flex items-center justify-between border-b border-white/5 bg-slate-900/60 px-6 py-4 backdrop-blur">
      <div>
        <p className="text-sm text-slate-400">Hoş geldin</p>
        <h2 className="text-lg font-semibold text-white">{user?.name ?? "Takım Üyesi"}</h2>
      </div>
      <div className="flex items-center gap-3">
        <span className="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-300">
          Rol: {user?.role ?? "-"}
        </span>
        <Button variant="ghost" onClick={() => signOut({ callbackUrl: "/login" })}>
          Çıkış Yap
        </Button>
      </div>
    </header>
  );
}
