import { BatteryMedium, Droplet, Recycle, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * 👤 María José — ícono + color de cada categoría (tokens battery / electronic / oil del Figma).
 * Si el admin crea una categoría nueva, cae en el ícono genérico de reciclaje.
 */
const STYLES: Record<string, { icon: typeof Recycle; className: string }> = {
  pilas: { icon: BatteryMedium, className: "bg-brand-50 text-battery" },
  electronicos: { icon: Smartphone, className: "bg-electronic-50 text-electronic" },
  aceite: { icon: Droplet, className: "bg-oil-50 text-oil" },
};

export function CategoryIcon({ slug, className }: { slug: string; className?: string }) {
  const { icon: Icon, className: tone } = STYLES[slug] ?? {
    icon: Recycle,
    className: "bg-sand text-ink-700",
  };
  return (
    <span className={cn("grid size-11 shrink-0 place-items-center rounded-full", tone, className)}>
      <Icon className="size-5" aria-hidden />
    </span>
  );
}
