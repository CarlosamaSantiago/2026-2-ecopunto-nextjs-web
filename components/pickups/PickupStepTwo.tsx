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
import { formatCOP, formatPoints, QUANTITY_LABEL, TIME_SLOT_LABEL } from "@/lib/utils";
import { usePickupDraftStore } from "@/store/pickup-draft.store";
import type { Address, TimeSlot, WasteCategory } from "@/types/api";
import { useHydrated } from "./useHydrated";

// paso 2: dia, franja, direccion y notas. al confirmar llama la server action
export function PickupStepTwo({
  categories,
  addresses,
}: {
  categories: WasteCategory[];
  addresses: Address[];
}) {
  const hydrated = useHydrated();
  const router = useRouter();
  // borrador que viene del paso 1
  const draft = usePickupDraftStore();
  // conecta el formulario con la server action
  const [state, action] = useActionState(createPickupAction, initialFormState);
  // muestra el toast de exito o error
  useActionToast(state);

  // si se creo, la action devuelve el id
  const pickupId = state.ok ? state.values?.pickupId : undefined;
  const reset = draft.reset;

  // cuando ya se creo: limpia el borrador y va al seguimiento
  useEffect(() => {
    if (!pickupId) return;
    reset();
    router.replace(`/recolecciones/${pickupId}?agendada=1`);
  }, [pickupId, reset, router]);

  // mientras carga el navegador
  if (!hydrated) return <Skeleton className="h-96" />;

  // si llego aqui sin elegir nada en el paso 1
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

  // si no ha elegido direccion se usa la predeterminada
  const defaultAddress = addresses.find((a) => a.isDefault) ?? addresses[0];
  const addressId = draft.addressId ?? defaultAddress?.id ?? null;

  // dias que se pueden elegir (hoy a +14)
  const days = schedulableDays();

  // datos para el resumen
  const selectedIds = draft.items.map((i) => i.categoryId);
  const selectedCategories = categories.filter((c) => selectedIds.includes(c.id));
  const points = estimatePoints(selectedIds, categories);
  const quantity = draft.items[0]?.quantity;

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      {/* pantalla de "confirmando" mientras se envia */}
      <ConfirmingOverlay />
      {/* error general del api */}
      <FormError message={state.ok ? undefined : state.message} />
      {/* los items del paso 1 viajan como texto json */}
      <input type="hidden" name="items" value={JSON.stringify(draft.items)} />

      {/* dias en fila horizontal (min-w-0 evita que la fila ensanche la pagina) */}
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

      {/* franjas horarias */}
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

      {/* direcciones del usuario, si no tiene lo manda a crear una */}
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

      {/* notas opcionales */}
      <TextAreaField
        label="Indicaciones para el reciclador (opcional)"
        name="notes"
        maxLength={250}
        placeholder="Dejar en portería, preguntar por Camila"
        value={draft.notes}
        onChange={(e) => draft.setSchedule({ notes: e.target.value })}
        error={state.errors?.notes}
      />

      {/* resumen: que entrega, tarifa y puntos */}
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

// error debajo de cada grupo de opciones
function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-danger mt-2 text-sm">
      {message}
    </p>
  );
}

// pantalla completa de "confirmando" mientras la action esta corriendo
function ConfirmingOverlay() {
  // pending es true mientras se envia el formulario
  const { pending } = useFormStatus();
  if (!pending) return null;
  return (
    <div
      role="status"
      className="bg-cream/90 fixed inset-0 z-[2000] flex flex-col items-center justify-center gap-4"
    >
      <Spinner className="text-brand-700 size-10 border-4" />
      <p className="font-serif text-xl font-bold">Confirmando tu recolección…</p>
    </div>
  );
}
