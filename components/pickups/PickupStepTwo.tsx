"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { CalendarCheck, Home, MapPin } from "lucide-react";
import { createPickupAction } from "@/app/(app)/agendar/actions";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormError, TextAreaField } from "@/components/ui/Field";
import { Skeleton, Spinner } from "@/components/ui/Spinner";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useActionToast } from "@/components/ui/useActionToast";
import { initialFormState } from "@/lib/form-state";
import { dayChipParts, estimatePoints, PICKUP_FEE_COP, schedulableDays, TIME_SLOTS } from "@/lib/pickups";
import { cn, formatCOP, formatPoints, QUANTITY_LABEL, TIME_SLOT_LABEL } from "@/lib/utils";
import { usePickupDraftStore } from "@/store/pickup-draft.store";
import type { Address, TimeSlot, WasteCategory } from "@/types/api";
import { useHydrated } from "./useHydrated";

/**
 * 👤 María José — Paso 2 (Figma 08 Fecha y dirección + 08c Confirmando).
 * Día, franja y dirección se guardan en el borrador al elegirlos; el submit va a una
 * Server Action. Si sale bien: reset() del borrador y vamos al seguimiento.
 */
export function PickupStepTwo({
  categories,
  addresses,
}: {
  categories: WasteCategory[];
  addresses: Address[];
}) {
  const hydrated = useHydrated();
  const router = useRouter();
  const draft = usePickupDraftStore();
  const [state, action] = useActionState(createPickupAction, initialFormState);
  useActionToast(state);

  const pickupId = state.ok ? state.values?.pickupId : undefined;
  const reset = draft.reset;
  useEffect(() => {
    if (!pickupId) return;
    reset(); // gestión del estado: el borrador ya no sirve
    router.replace(`/recolecciones/${pickupId}?agendada=1`);
  }, [pickupId, reset, router]);

  if (!hydrated) return <Skeleton className="h-96" />;

  if (draft.items.length === 0 && !pickupId) {
    return (
      <EmptyState
        title="Primero elige qué vas a entregar"
        description="Tu borrador está vacío."
        action={
          <ButtonLink href="/agendar" size="sm">
            Ir al paso 1
          </ButtonLink>
        }
      />
    );
  }

  const defaultAddress = addresses.find((a) => a.isDefault) ?? addresses[0];
  const addressId = draft.addressId ?? defaultAddress?.id ?? null;
  const days = schedulableDays();
  const selectedCategories = categories.filter((c) => draft.items.some((i) => i.categoryId === c.id));
  const points = estimatePoints(
    draft.items.map((i) => i.categoryId),
    categories,
  );
  const quantity = draft.items[0]?.quantity;

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <ConfirmingOverlay />
      <FormError message={state.ok ? undefined : state.message} />
      <input type="hidden" name="items" value={JSON.stringify(draft.items)} />

      {/* min-w-0: un fieldset por defecto no se encoge y la fila de días ensancharía la página */}
      <fieldset className="min-w-0">
        <legend className="mb-3 text-lg font-semibold">¿Qué día?</legend>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
          {days.map((d) => {
            const { weekday, day, month } = dayChipParts(d);
            return (
              <label key={d} className="relative shrink-0 cursor-pointer">
                <input
                  type="radio"
                  name="scheduledDate"
                  value={d}
                  checked={draft.scheduledDate === d}
                  onChange={() => draft.setSchedule({ scheduledDate: d })}
                  className="peer sr-only"
                  aria-label={`${weekday} ${day} ${month}`}
                />
                <span className="border-line text-ink-700 peer-checked:border-brand-700 peer-checked:bg-brand-700 peer-focus-visible:ring-brand-100 flex w-16 flex-col items-center rounded-xl border bg-white py-2 text-sm peer-checked:text-white peer-focus-visible:ring-2">
                  <span className="text-xs capitalize">{weekday}</span>
                  <span className="text-lg font-bold">{day}</span>
                  <span className="text-xs capitalize">{month}</span>
                </span>
              </label>
            );
          })}
        </div>
        <FieldError message={state.errors?.scheduledDate} />
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-lg font-semibold">¿En qué franja?</legend>
        <div className="grid grid-cols-2 gap-2">
          {TIME_SLOTS.map((slot) => (
            <label key={slot} className="relative cursor-pointer">
              <input
                type="radio"
                name="timeSlot"
                value={slot}
                checked={draft.timeSlot === slot}
                onChange={() => draft.setSchedule({ timeSlot: slot as TimeSlot })}
                className="peer sr-only"
              />
              <span className="border-line text-ink-700 peer-checked:border-brand-700 peer-checked:bg-brand-50 peer-checked:text-brand-700 peer-focus-visible:ring-brand-100 block rounded-xl border bg-white px-3 py-3 text-center text-sm font-semibold peer-focus-visible:ring-2">
                {TIME_SLOT_LABEL[slot]}
              </span>
            </label>
          ))}
        </div>
        <FieldError message={state.errors?.timeSlot} />
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-lg font-semibold">¿Dónde la recogemos?</legend>
        {addresses.length === 0 ? (
          <EmptyState
            title="No tienes direcciones"
            description="Agrega una para que el reciclador sepa a dónde ir."
            action={
              <ButtonLink href="/perfil/direcciones" size="sm">
                Agregar dirección
              </ButtonLink>
            }
          />
        ) : (
          <div className="flex flex-col gap-2">
            {addresses.map((a) => (
              <label key={a.id} className="relative cursor-pointer">
                <input
                  type="radio"
                  name="addressId"
                  value={a.id}
                  checked={addressId === a.id}
                  onChange={() => draft.setSchedule({ addressId: a.id })}
                  className="peer sr-only"
                />
                <span className="rounded-card border-line peer-checked:border-brand-700 peer-checked:ring-brand-100 peer-focus-visible:ring-brand-100 flex items-center gap-3 border bg-white p-4 peer-checked:ring-2 peer-focus-visible:ring-2">
                  {a.isDefault ? (
                    <Home className="text-brand-700 size-5" aria-hidden />
                  ) : (
                    <MapPin className="text-ink-500 size-5" aria-hidden />
                  )}
                  <span>
                    <span className="block font-semibold">{a.label}</span>
                    <span className="text-ink-500 block text-sm">{a.line}</span>
                  </span>
                </span>
              </label>
            ))}
          </div>
        )}
        <FieldError message={state.errors?.addressId} />
      </fieldset>

      <TextAreaField
        label="Indicaciones para el reciclador (opcional)"
        name="notes"
        maxLength={250}
        placeholder="Dejar en portería, preguntar por Camila"
        value={draft.notes}
        onChange={(e) => draft.setSchedule({ notes: e.target.value })}
        error={state.errors?.notes}
      />

      <Card className="flex flex-col gap-2 text-sm">
        <h2 className="text-base font-semibold">Resumen</h2>
        <p>
          {selectedCategories.map((c) => c.name).join(", ")}
          {quantity ? ` · ${QUANTITY_LABEL[quantity]}` : ""}
        </p>
        <div className="flex justify-between">
          <span className="text-ink-500">Tarifa a domicilio</span>
          <span className="font-semibold">{formatCOP(PICKUP_FEE_COP)}</span>
        </div>
        <div className="text-brand-700 flex justify-between font-semibold">
          <span>Al entregarla ganas</span>
          <span>+{formatPoints(points)} EcoPuntos</span>
        </div>
        <FieldError message={state.errors?.items} />
      </Card>

      <SubmitButton icon={<CalendarCheck className="size-5" aria-hidden />}>
        Confirmar recolección
      </SubmitButton>
    </form>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-danger mt-2 text-sm">
      {message}
    </p>
  );
}

/** Figma 08c "Confirmando": se muestra mientras la Server Action está en curso. */
function ConfirmingOverlay() {
  const { pending } = useFormStatus();
  if (!pending) return null;
  return (
    <div
      role="status"
      className={cn("bg-cream/90 fixed inset-0 z-[2000] flex flex-col items-center justify-center gap-4")}
    >
      <Spinner className="text-brand-700 size-10 border-4" />
      <p className="font-serif text-xl font-bold">Confirmando tu recolección…</p>
    </div>
  );
}
