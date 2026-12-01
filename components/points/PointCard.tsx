import Link from "next/link";
import { ChevronRight, MapPin } from "lucide-react";
import { Badge, Card, VerifiedBadge } from "@/components/ui/Card";
import { getOpenStatus } from "@/lib/points";
import { cn, formatKm } from "@/lib/utils";
import type { CollectionPoint } from "@/types/api";
import { CategoryBadges } from "./CategoryBadges";

/**
 * 👤 Joshua — Tarjeta de punto (Figma 02 Inicio · 16 Todos los puntos · 15 Buscar).
 * Sirve en Server y Client Components (no usa hooks).
 */
export function PointCard({
  point,
  distanceKm,
  href = `/puntos/${point.id}`,
  now,
  className,
}: {
  point: CollectionPoint;
  distanceKm?: number;
  href?: string;
  /** Para tests: fija la hora con la que se calcula "Abierto / Cerrado". */
  now?: Date;
  className?: string;
}) {
  const status = getOpenStatus(point.openingHours, now);

  return (
    <Link href={href} className="group block h-full" aria-label={`Ver ${point.name}`}>
      <Card
        className={cn(
          "group-hover:border-brand-300 flex h-full items-center gap-3 transition-colors",
          className,
        )}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-semibold">{point.name}</h3>
            {point.isVerified && <VerifiedBadge />}
          </div>
          <p className="text-ink-500 mt-1 flex items-center gap-1 text-sm">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">
              {point.address} · {point.neighborhood}
            </span>
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            {distanceKm !== undefined && (
              <Badge tone="neutral" className="font-bold">
                {formatKm(distanceKm)}
              </Badge>
            )}
            <span className={cn("font-semibold", status.isOpen ? "text-brand-600" : "text-ink-500")}>
              {status.label}
            </span>
          </div>
          <CategoryBadges categories={point.categories} className="mt-2" />
        </div>
        <ChevronRight className="text-ink-300 size-5 shrink-0" aria-hidden />
      </Card>
    </Link>
  );
}
