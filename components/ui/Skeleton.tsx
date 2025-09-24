'use client';

import clsx from "clsx";
import { HTMLAttributes } from "react";

export default function Skeleton({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx("animate-pulse rounded-md bg-slate-800/70", className)} {...rest} />;
}
