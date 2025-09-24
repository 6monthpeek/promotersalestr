'use client';

import clsx from "clsx";
import { ReactNode } from "react";

type TabsProps<T extends string> = {
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: ReactNode; badge?: ReactNode }>;
  size?: "sm" | "md";
};

export default function Tabs<T extends string>({ value, onChange, options, size = "md" }: TabsProps<T>) {
  return (
    <div className="inline-flex items-center gap-1 rounded-full bg-slate-900/80 p-1 text-sm">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={clsx(
              "flex items-center gap-2 rounded-full px-3 py-1.5 transition focus:outline-none",
              active
                ? "bg-brand-500 text-white shadow"
                : "text-slate-300 hover:bg-slate-800/80"
            )}
          >
            <span className={size === "sm" ? "text-xs font-medium" : "text-sm font-medium"}>{option.label}</span>
            {option.badge && <span className="text-[10px] font-semibold text-slate-200/80">{option.badge}</span>}
          </button>
        );
      })}
    </div>
  );
}
