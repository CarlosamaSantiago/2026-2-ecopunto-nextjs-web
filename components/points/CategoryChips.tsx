"use client";

import { BatteryMedium, Droplet, Smartphone } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { useMapFilterStore } from "@/store/map-filter.store";

/** Chips del inicio: Todos · Pilas · Electrónicos · Aceite (estado en Zustand). */
const options = [
  { value: "todos", label: "Todos", icon: null },
  { value: "pilas", label: "Pilas", icon: <BatteryMedium className="size-4" aria-hidden /> },
  { value: "electronicos", label: "Electrónicos", icon: <Smartphone className="size-4" aria-hidden /> },
  { value: "aceite", label: "Aceite", icon: <Droplet className="size-4" aria-hidden /> },
] as const;

export function CategoryChips() {
  const category = useMapFilterStore((s) => s.category);
  const setCategory = useMapFilterStore((s) => s.setCategory);

  return (
    <div
      className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1"
      role="group"
      aria-label="Filtrar por tipo de residuo"
    >
      {options.map((o) => (
        <Chip
          key={o.value}
          selected={category === o.value}
          icon={o.icon}
          onClick={() => setCategory(o.value)}
        >
          {o.label}
        </Chip>
      ))}
    </div>
  );
}
