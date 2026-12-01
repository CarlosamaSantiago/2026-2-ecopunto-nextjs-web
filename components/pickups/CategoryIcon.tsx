import { BatteryMedium, Droplet, Recycle, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

// icono y color de cada categoria
const STYLES: Record<string, { icon: typeof Recycle; className: string }> = {
  pilas: { icon: BatteryMedium, className: "bg-brand-50 text-battery" },
  electronicos: { icon: Smartphone, className: "bg-electronic-50 text-electronic" },
  aceite: { icon: Droplet, className: "bg-oil-50 text-oil" },
};

// si la categoria no esta en la lista usa el icono de reciclaje
const DEFAULT_STYLE = { icon: Recycle, className: "bg-sand text-ink-700" };

export function CategoryIcon({ slug, className }: { slug: string; className?: string }) {
  const style = STYLES[slug] ?? DEFAULT_STYLE;
  const Icon = style.icon;
  const tone = style.className;
  return (
    <span className={cn("grid size-11 shrink-0 place-items-center rounded-full", tone, className)}>
      <Icon className="size-5" aria-hidden />
    </span>
  );
}
