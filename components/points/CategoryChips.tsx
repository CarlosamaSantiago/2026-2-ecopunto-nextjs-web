"use client";

import { useMapFilterStore } from "@/store/map-filter.store";
import { CategoryFilterChips } from "./CategoryFilterChips";

/** Chips del inicio: Todos · Pilas · Electrónicos · Aceite (estado en Zustand). */
export function CategoryChips() {
  const category = useMapFilterStore((s) => s.category);
  const setCategory = useMapFilterStore((s) => s.setCategory);
  return <CategoryFilterChips value={category} onChange={setCategory} />;
}
