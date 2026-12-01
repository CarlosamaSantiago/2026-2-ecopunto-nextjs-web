"use client";

import { useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowRight, CalendarDays, Clock, MapPin, MessageSquare, User, XCircle } from "lucide-react";
import { changePickupStatusAction } from "@/app/(operator)/operador/actions";
import { PickupStatusBadge } from "@/components/pickups/PickupStatusBadge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { isCancellable, nextStatus, pickupPoints } from "@/lib/pickups";
import { formatDate, formatPoints, PICKUP_STATUS_LABEL, QUANTITY_LABEL, TIME_SLOT_LABEL } from "@/lib/utils";
import type { Pickup, PickupStatus } from "@/types/api";

// tarjeta del operador: datos para ir a recoger y boton del siguiente estado
export function OperatorPickupCard({ pickup }: { pickup: Pickup }) {
  const [pending, startTransition] = useTransition();
  // siguiente estado (null si ya termino)
  const next = nextStatus(pickup.status);
  // puntos que gana el ciudadano al entregar
  const points = pickupPoints(pickup.items);
  // se puede cancelar si esta agendada o en camino
  const canCancel = isCancellable(pickup.status);
  // "pilas · 1 bolsa  |  aceite · 1 bolsa"
  const itemsText = pickup.items
    .map((i) => `${i.category.name} · ${QUANTITY_LABEL[i.quantity]}`)
    .join("  |  ");

  // llama la action para cambiar el estado y muestra el toast
  const move = (to: PickupStatus) =>
    startTransition(async () => {
      const res = await changePickupStatusAction(pickup.id, pickup.status, to);
      if (res.ok) {
        toast.success(res.message);
      } else {
        toast.error(res.message ?? "No pudimos actualizar la recolección");
      }
    });

  return (
    <Card className="flex flex-col gap-3" aria-label={`Recolección en ${pickup.addressLine}`} role="article">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PickupStatusBadge status={pickup.status} />
        <Link
          href={`/operador/recolecciones/${pickup.id}`}
          className="text-brand-700 text-xs font-semibold underline"
        >
          Ver seguimiento
        </Link>
      </div>
      <div className="grid gap-1 text-sm md:grid-cols-2">
        <p className="flex items-center gap-2 font-semibold capitalize">
          <CalendarDays className="text-ink-500 size-4" aria-hidden /> {formatDate(pickup.scheduledDate)}
        </p>
        <p className="flex items-center gap-2">
          <Clock className="text-ink-500 size-4" aria-hidden /> {TIME_SLOT_LABEL[pickup.timeSlot]}
        </p>
        {pickup.user && (
          <p className="flex items-center gap-2 md:col-span-2">
            <User className="text-ink-500 size-4 shrink-0" aria-hidden /> {pickup.user.fullName}
          </p>
        )}
        <p className="flex items-center gap-2 md:col-span-2">
          <MapPin className="text-ink-500 size-4 shrink-0" aria-hidden /> {pickup.addressLine}
        </p>
        {pickup.notes && (
          <p className="flex items-center gap-2 md:col-span-2">
            <MessageSquare className="text-ink-500 size-4 shrink-0" aria-hidden /> {pickup.notes}
          </p>
        )}
      </div>
      <p className="text-brand-700 text-xs font-semibold">+{formatPoints(points)} EcoPuntos al entregar</p>
      <p className="text-ink-700 text-sm">{itemsText}</p>

      {/* botones: siguiente estado y cancelar */}
      {(next || canCancel) && (
        <div className="flex flex-wrap gap-2">
          {/* entregada pide confirmacion porque da puntos */}
          {next === "DELIVERED" ? (
            <ConfirmDialog
              title="¿Marcar como entregada?"
              description={`El ciudadano recibirá +${formatPoints(points)} EcoPuntos. Esto no se puede deshacer.`}
              confirmLabel="Sí, entregada"
              onConfirm={() => move("DELIVERED")}
              trigger={(open) => (
                <Button loading={pending} onClick={open} icon={<ArrowRight className="size-4" aria-hidden />}>
                  Marcar: {PICKUP_STATUS_LABEL.DELIVERED}
                </Button>
              )}
            />
          ) : (
            next && (
              <Button
                loading={pending}
                onClick={() => move(next)}
                icon={<ArrowRight className="size-4" aria-hidden />}
              >
                Marcar: {PICKUP_STATUS_LABEL[next]}
              </Button>
            )
          )}
          {canCancel && (
            <ConfirmDialog
              title="¿Cancelar la recolección?"
              description="Le avisaremos al ciudadano que no se hará."
              confirmLabel="Sí, cancelar"
              onConfirm={() => move("CANCELLED")}
              trigger={(open) => (
                <Button
                  variant="ghost"
                  className="text-danger hover:bg-danger-50"
                  disabled={pending}
                  onClick={open}
                  icon={<XCircle className="size-4" aria-hidden />}
                >
                  Cancelar
                </Button>
              )}
            />
          )}
        </div>
      )}
    </Card>
  );
}
