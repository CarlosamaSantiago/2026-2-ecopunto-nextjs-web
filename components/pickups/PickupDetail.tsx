import { CalendarDays, CheckCircle2, Clock, Leaf, MapPin, Truck, User } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { CategoryIcon } from "@/components/pickups/CategoryIcon";
import { PickupActions } from "@/components/pickups/PickupActions";
import { PickupStatusBadge } from "@/components/pickups/PickupStatusBadge";
import { PickupTimeline } from "@/components/pickups/PickupTimeline";
import { Card } from "@/components/ui/Card";
import { pickupPoints } from "@/lib/pickups";
import { formatCOP, formatDate, formatPoints, QUANTITY_LABEL, TIME_SLOT_LABEL } from "@/lib/utils";
import type { Pickup, PickupStatus } from "@/types/api";

/**
 * Seguimiento de una recolección: línea de tiempo, detalles y botones.
 * Lo usan tres páginas con su propio "volver":
 *  - /recolecciones/[id]           ciudadano (dueño)
 *  - /admin/recolecciones/[id]     admin (dentro de su panel, muestra el ciudadano)
 *  - /operador/recolecciones/[id]  operador (dentro de su panel, muestra el ciudadano)
 */
export function PickupDetail({
  pickup,
  backHref,
  isOwner,
  showCitizen = false,
  justScheduled = false,
}: {
  pickup: Pickup;
  backHref: string;
  isOwner: boolean;
  showCitizen?: boolean;
  justScheduled?: boolean;
}) {
  // puntos ganados o por ganar
  const points = pickup.status === "DELIVERED" ? pickup.pointsAwarded : pickupPoints(pickup.items);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Seguimiento"
        subtitle={showCitizen && pickup.user ? `Recolección de ${pickup.user.fullName}` : undefined}
        backHref={backHref}
        action={<PickupStatusBadge status={pickup.status} />}
      />

      {/* aviso verde si acaba de agendarla */}
      {justScheduled && pickup.status === "SCHEDULED" && (
        <div role="status" className="bg-brand-700 rounded-card flex items-center gap-3 p-4 text-white">
          <CheckCircle2 className="size-8 shrink-0" aria-hidden />
          <div>
            <p className="font-serif text-lg font-bold">¡Recolección agendada!</p>
            <p className="text-sm text-white/80">Te avisaremos cuando el reciclador vaya en camino.</p>
          </div>
        </div>
      )}

      {/* linea de tiempo de los estados */}
      <Card>
        <PickupTimeline status={pickup.status} history={pickup.statusHistory} />
      </Card>

      {/* detalles: fecha, franja, direccion, reciclador, notas */}
      <Card className="flex flex-col gap-3 text-sm">
        <h2 className="text-base font-semibold">Detalles</h2>
        <p className="flex items-center gap-2 capitalize">
          <CalendarDays className="text-ink-500 size-4" aria-hidden /> {formatDate(pickup.scheduledDate)}
        </p>
        <p className="flex items-center gap-2">
          <Clock className="text-ink-500 size-4" aria-hidden /> {TIME_SLOT_LABEL[pickup.timeSlot]}
        </p>
        <p className="flex items-center gap-2">
          <MapPin className="text-ink-500 size-4 shrink-0" aria-hidden /> {pickup.addressLine}
        </p>
        {showCitizen && pickup.user && (
          <p className="flex items-center gap-2">
            <User className="text-ink-500 size-4 shrink-0" aria-hidden /> Ciudadano: {pickup.user.fullName} ·{" "}
            {pickup.user.email}
          </p>
        )}
        <p className="flex items-center gap-2">
          <Truck className="text-ink-500 size-4" aria-hidden /> Reciclador:{" "}
          {pickup.operator?.fullName ?? "por asignar"}
        </p>
        {pickup.notes && <p className="bg-sand rounded-xl px-3 py-2">“{pickup.notes}”</p>}

        {/* categorias con su cantidad */}
        <ul className="border-line flex flex-col gap-2 border-t pt-3">
          {pickup.items.map((item) => (
            <li key={item.id} className="flex items-center gap-3">
              <CategoryIcon slug={item.category.slug} className="size-9" />
              <span className="flex-1 font-semibold">{item.category.name}</span>
              <span className="text-ink-500">{QUANTITY_LABEL[item.quantity]}</span>
            </li>
          ))}
        </ul>

        <div className="border-line flex justify-between border-t pt-3">
          <span className="text-ink-500">Tarifa a domicilio</span>
          <span className="font-semibold">{formatCOP(pickup.fee)}</span>
        </div>
        <p className="bg-brand-50 text-brand-700 flex items-center gap-2 rounded-xl px-3 py-2 font-semibold">
          <Leaf className="size-4" aria-hidden />
          {pointsMessage(pickup.status, points)}
        </p>
      </Card>

      {/* botones de reagendar y cancelar */}
      <PickupActions pickup={pickup} isOwner={isOwner} />
    </div>
  );
}

// texto de puntos segun el estado
function pointsMessage(status: PickupStatus, points: number) {
  if (status === "DELIVERED") return `Ganaste +${formatPoints(points)} EcoPuntos`;
  if (status === "CANCELLED") return "Sin EcoPuntos: la recolección se canceló";
  return `Ganarás +${formatPoints(points)} EcoPuntos al entregarla`;
}
