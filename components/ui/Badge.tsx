'use client';

import clsx from "clsx";
import { HTMLAttributes } from "react";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: "success" | "warning" | "danger" | "default";
};

const toneStyles: Record<NonNullable<BadgeProps["tone"]>, string> = {
  default: "bg-slate-800 text-slate-200",
  success: "bg-emerald-500/15 text-emerald-300",
  warning: "bg-amber-400/15 text-amber-300",
  danger: "bg-rose-500/15 text-rose-300",
};

export default function Badge({ className, tone = "default", ...rest }: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide",
        toneStyles[tone],
        className
      )}
      {...rest}
    />
  );
}
