'use client';

import clsx from "clsx";
import { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  variant?: "solid" | "translucent";
};

export function Card({ className, variant = "translucent", ...rest }: CardProps) {
  return (
    <div
      className={clsx(
        "rounded-2xl border border-white/5 shadow-card backdrop-blur",
        variant === "solid" ? "bg-slate-900/90" : "bg-slate-900/50",
        className
      )}
      {...rest}
    />
  );
}

export function CardHeader({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx("flex items-center justify-between gap-2 px-6 pt-6", className)} {...rest} />;
}

export function CardTitle({ className, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={clsx("text-sm font-semibold uppercase tracking-wide text-slate-400", className)} {...rest} />;
}

export function CardContent({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx("px-6 pb-6", className)} {...rest} />;
}
