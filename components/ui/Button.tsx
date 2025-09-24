'use client';

import clsx from "clsx";
import { ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "secondary" | "ghost";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  loading?: boolean;
};

const variantStyles: Record<Variant, string> = {
  primary: "bg-brand-500 text-white hover:bg-brand-400 focus-visible:ring-brand-300",
  secondary: "bg-slate-800 text-slate-100 hover:bg-slate-700 focus-visible:ring-slate-400",
  ghost: "bg-transparent text-slate-200 hover:bg-slate-800/60 focus-visible:ring-slate-500",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", loading = false, children, disabled, ...rest }, ref) => {
    return (
      <button
        ref={ref}
        className={clsx(
          "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-60",
          variantStyles[variant],
          className
        )}
        disabled={disabled || loading}
        {...rest}
      >
        {loading && (
          <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/70 border-t-transparent" aria-hidden />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
