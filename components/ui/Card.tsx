import type { ComponentProps } from "react";
import { BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className={cn("rounded-card border-line border bg-white p-4 shadow-sm", className)} {...props} />
  );
}

const badgeTones = {
  brand: "bg-brand-50 text-brand-700",
  oil: "bg-oil-50 text-oil",
  electronic: "bg-electronic-50 text-electronic",
  neutral: "bg-sand text-ink-700",
  danger: "bg-danger-50 text-danger",
} as const;

export function Badge({
  tone = "brand",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: keyof typeof badgeTones }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        badgeTones[tone],
        className,
      )}
      {...props}
    />
  );
}

/** Sello "Verificado" (validado en la prueba A/B del pitch). */
export function VerifiedBadge() {
  return (
    <Badge tone="brand">
      <BadgeCheck className="size-3.5" aria-hidden /> Verificado
    </Badge>
  );
}
