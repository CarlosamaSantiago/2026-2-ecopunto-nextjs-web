"use client";

import { Chip } from "@/components/ui/Chip";
import type { CategorySlug } from "@/types/api";
import { CATEGORY_OPTIONS } from "./category-options";

/** 👤 Joshua — chips controlados de categoría (los usan el inicio y Buscar). */
export function CategoryFilterChips({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: CategorySlug | "todos") => void;
}) {
  return (
    <div
      className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1"
      role="group"
      aria-label="Filtrar por tipo de residuo"
    >
      {CATEGORY_OPTIONS.map((o) => (
        <Chip key={o.value} selected={value === o.value} icon={o.icon} onClick={() => onChange(o.value)}>
          {o.label}
        </Chip>
      ))}
    </div>
  );
}
