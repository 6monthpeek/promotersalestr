"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

type SidebarRole = "admin" | "analyst";

type NavItem = {
  label: string;
  description?: string;
  href: string;
  roles: SidebarRole[];
};

const navItems: NavItem[] = [
  { label: "Kontrol Paneli", description: "Genel durum", href: "/dashboard", roles: ["admin", "analyst"] },
  { label: "Satislar", description: "Dilimler & kayit", href: "/sales", roles: ["admin", "analyst"] },
  { label: "Rakip Verileri", description: "Pazar payi", href: "/market-share", roles: ["admin", "analyst"] },
  { label: "Dönemler", description: "Aylik periyotlar", href: "/admin/periods", roles: ["admin"] },
  { label: "Kategoriler", description: "Mal kodu yönetimi", href: "/admin/categories", roles: ["admin"] },
  { label: "Segmentler", description: "Segment katalogu", href: "/admin/segments", roles: ["admin"] },
  { label: "Markalar", description: "Renk ve durum", href: "/admin/brands", roles: ["admin"] },
  { label: "Kullanicilar", description: "Ekip erisimi", href: "/admin/users", roles: ["admin"] }
];

interface SidebarProps {
  role: SidebarRole;
}

function NavLinks({ role }: SidebarProps) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-2">
      {navItems
        .filter((item) => item.roles.includes(role))
        .map((item) => {
          const active = pathname === item.href || pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "group relative overflow-hidden rounded-xl border border-transparent bg-slate-900/40 p-4 transition",
                active
                  ? "border-brand-500/60 bg-brand-500/10 shadow-lg shadow-brand-500/10"
                  : "hover:border-slate-700 hover:bg-slate-900/60"
              )}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">{item.label}</p>
                  {item.description && <p className="text-xs text-slate-400">{item.description}</p>}
                </div>
                <div
                  className={clsx(
                    "h-8 w-8 rounded-full border border-white/10",
                    active ? "bg-brand-500/30" : "bg-slate-800/60"
                  )}
                />
              </div>
            </Link>
          );
        })}
    </nav>
  );
}

export default function Sidebar({ role }: SidebarProps) {
  return (
    <aside className="hidden w-72 flex-shrink-0 border-r border-white/5 bg-gradient-to-b from-slate-950/95 to-slate-950/60 px-6 py-8 md:block">
      <div className="mb-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-200">
          Logitech Lighthouse
        </span>
        <p className="mt-4 text-sm text-slate-400">
          Mediamarkt satislarini, rakip paylarini ve ekip rollerini tek yerden yönetin.
        </p>
      </div>
      <NavLinks role={role} />
    </aside>
  );
}
