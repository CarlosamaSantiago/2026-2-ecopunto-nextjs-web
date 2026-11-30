import Link from "next/link";
import { CalendarDays, ChevronRight, Clock, MapPin } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { pickupPoints } from "@/lib/pickups";
import { formatDate, formatPoints, TIME_SLOT_LABEL } from "@/lib/utils";
import type { Pickup } from "@/types/api";
import { PickupStatusBadge } from "./PickupStatusBadge";

/** 👤 María José — tarjeta de una recolección en "Mis recolecciones" (estilo 12 Perfil · Historial). */
export function PickupCard({
  pickup,
  href = `/recolecciones/${pickup.id}`,
}: {
  pickup: Pickup;
  href?: string;
}) {
  const points = pickup.status === "DELIVERED" ? pickup.pointsAwarded : pickupPoints(pickup.items);
  return (
    <Link
      href={href}
      className="group block"
      aria-label={`Ver recolección del ${formatDate(pickup.scheduledDate)}`}
    >
      <Card className="group-hover:border-brand-300 flex items-center gap-3 transition-colors">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <PickupStatusBadge status={pickup.status} />
            <span className="text-ink-500 text-xs">
              {pickup.status === "DELIVERED" ? "Ganaste" : "Ganarás"} +{formatPoints(points)} EcoPuntos
            </span>
          </div>
          <p className="mt-2 flex items-center gap-1.5 font-semibold capitalize">
            <CalendarDays className="text-ink-500 size-4" aria-hidden /> {formatDate(pickup.scheduledDate)}
          </p>
          <p className="text-ink-500 mt-1 flex items-center gap-1.5 text-sm">
            <Clock className="size-3.5" aria-hidden /> {TIME_SLOT_LABEL[pickup.timeSlot]}
          </p>
          <p className="text-ink-500 mt-1 flex items-center gap-1.5 text-sm">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{pickup.addressLine}</span>
          </p>
          <p className="text-ink-700 mt-2 text-sm">{pickup.items.map((i) => i.category.name).join(" · ")}</p>
        </div>
        <ChevronRight className="text-ink-300 size-5 shrink-0" aria-hidden />
      </Card>
    </Link>
  );
}
