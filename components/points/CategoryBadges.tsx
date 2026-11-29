import { BatteryMedium, Droplet, Recycle, Smartphone } from "lucide-react";
import { Badge } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { WasteCategory } from "@/types/api";

/** 👤 Joshua — color e ícono de cada categoría (mismos del Figma y de los pines del mapa). */
export const CATEGORY_STYLE: Record<
  string,
  { tone: "brand" | "electronic" | "oil" | "neutral"; Icon: typeof Recycle }
> = {
  pilas: { tone: "brand", Icon: BatteryMedium },
  electronicos: { tone: "electronic", Icon: Smartphone },
  aceite: { tone: "oil", Icon: Droplet },
};

/** Fondo + color del círculo del ícono de una categoría. */
export const TONE_ICON_CLASS = {
  brand: "bg-brand-50 text-brand-700",
  electronic: "bg-electronic-50 text-electronic",
  oil: "bg-oil-50 text-oil",
  neutral: "bg-sand text-ink-700",
} as const;

export const categoryStyle = (slug: string) =>
  CATEGORY_STYLE[slug] ?? { tone: "neutral" as const, Icon: Recycle };

export function CategoryBadges({
  categories,
  className,
}: {
  categories: Pick<WasteCategory, "id" | "slug" | "name">[];
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)} aria-label="Qué recibe">
      {categories.map((c) => {
        const { tone, Icon } = categoryStyle(c.slug);
        return (
          <li key={c.id}>
            <Badge tone={tone}>
              <Icon className="size-3.5" aria-hidden />
              {c.name}
            </Badge>
          </li>
        );
      })}
    </ul>
  );
}
