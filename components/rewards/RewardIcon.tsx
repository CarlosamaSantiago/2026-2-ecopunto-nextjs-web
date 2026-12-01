import { Coffee, Gift, Leaf, ShoppingBag, Sprout, Tag, Ticket } from "lucide-react";
import { cn } from "@/lib/utils";

// el backend guarda el icono como texto, aqui se pasa al icono real
const ICONS = {
  tag: Tag,
  coffee: Coffee,
  ticket: Ticket,
  sprout: Sprout,
  leaf: Leaf,
  "shopping-bag": ShoppingBag,
  gift: Gift,
} as const;

export function RewardIcon({ name, className }: { name: string; className?: string }) {
  // si el nombre no existe usa el regalo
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
