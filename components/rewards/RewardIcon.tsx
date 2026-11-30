import { Coffee, Gift, Leaf, ShoppingBag, Sprout, Tag, Ticket } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * 👤 María José — el backend guarda el nombre del ícono como texto (reward.icon).
 * Aquí se traduce a un ícono de lucide; si no existe, se usa el regalo.
 */
const ICONS = {
  tag: Tag,
  coffee: Coffee,
  ticket: Ticket,
  sprout: Sprout,
  leaf: Leaf,
  "shopping-bag": ShoppingBag,
  gift: Gift,
} as const;

export const REWARD_ICON_NAMES = Object.keys(ICONS) as (keyof typeof ICONS)[];

export function RewardIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name as keyof typeof ICONS] ?? Gift;
  return (
    <span
      className={cn(
        "bg-brand-50 text-brand-700 grid size-11 shrink-0 place-items-center rounded-full",
        className,
      )}
    >
      <Icon className="size-5" aria-hidden />
    </span>
  );
}
