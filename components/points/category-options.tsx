import { BatteryMedium, Droplet, Smartphone } from "lucide-react";

/**
 * 👤 Joshua — Todos · Pilas · Electrónicos · Aceite.
 * Sin "use client": lo usan Server Components (/puntos) y Client Components (chips).
 */
export const CATEGORY_OPTIONS = [
  { value: "todos", label: "Todos", icon: null },
  { value: "pilas", label: "Pilas", icon: <BatteryMedium className="size-4" aria-hidden /> },
  { value: "electronicos", label: "Electrónicos", icon: <Smartphone className="size-4" aria-hidden /> },
  { value: "aceite", label: "Aceite", icon: <Droplet className="size-4" aria-hidden /> },
] as const;
