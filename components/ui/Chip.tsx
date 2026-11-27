"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Chips de filtro (Todos / Pilas / Electrónicos / Aceite) y opciones tipo toggle. */
export function Chip({
  selected,
  icon,
  className,
  children,
  ...props
}: ComponentProps<"button"> & { selected?: boolean; icon?: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
        selected
          ? "border-brand-700 bg-brand-700 text-white"
          : "border-line text-ink-700 hover:border-brand-300 bg-white",
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
