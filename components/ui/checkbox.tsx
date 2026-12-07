"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Checkbox({
  id,
  checked,
  onChange,
  disabled,
  label,
  description,
  error,
  tone = "default",
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label: React.ReactNode;
  description?: React.ReactNode;
  error?: string;
  tone?: "default" | "strong";
}) {
  return (
    <div>
      <div
        className={cn(
          "flex gap-3 rounded-lg border p-3.5 transition-colors",
          checked
            ? tone === "strong"
              ? "border-gold bg-gold-pale"
              : "border-navy/40 bg-cream"
            : "border-slate-200 bg-white hover:border-slate-300",
          error && !checked && "border-ghana-red/60",
          disabled && "opacity-60",
        )}
      >
        <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
          <input
            id={id}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            onChange={(e) => onChange(e.target.checked)}
            className="peer h-5 w-5 cursor-pointer appearance-none rounded border border-slate-400 bg-white checked:border-navy checked:bg-navy disabled:cursor-not-allowed"
          />
          <Check
            className="pointer-events-none absolute h-3.5 w-3.5 text-white opacity-0 peer-checked:opacity-100"
            strokeWidth={3}
            aria-hidden
          />
        </span>
        <label htmlFor={id} className="cursor-pointer select-none text-[13.5px] leading-6 text-navy">
          {label}
          {description && (
            <span className="mt-0.5 block text-xs leading-5 text-slate-500">{description}</span>
          )}
        </label>
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs font-medium text-ghana-red">
          {error}
        </p>
      )}
    </div>
  );
}
