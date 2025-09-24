'use client';

import clsx from "clsx";
import { forwardRef, SelectHTMLAttributes } from "react";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  hint?: string;
};

const Select = forwardRef<HTMLSelectElement, SelectProps>(({ className, label, hint, id, children, ...rest }, ref) => {
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={id}
        className={clsx(
          "w-full appearance-none rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-400/40",
          className
        )}
        {...rest}
      >
        {children}
      </select>
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  );
});

Select.displayName = "Select";

export default Select;
