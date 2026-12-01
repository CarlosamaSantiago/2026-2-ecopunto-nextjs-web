"use client";

import { useActionState, useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { CalendarClock, XCircle } from "lucide-react";
import { cancelPickupAction, reschedulePickupAction } from "@/app/(app)/recolecciones/actions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FormError, SelectField, TextAreaField } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useActionToast } from "@/components/ui/useActionToast";
import { initialFormState } from "@/lib/form-state";
import { isCancellable, schedulableDays, TIME_SLOTS } from "@/lib/pickups";
import { formatDate, TIME_SLOT_LABEL } from "@/lib/utils";
import type { Pickup } from "@/types/api";

// botones del seguimiento: reagendar y cancelar (con dialogo de confirmacion)
export function PickupActions({ pickup, isOwner }: { pickup: Pickup; isOwner: boolean }) {
  // pending mientras se cancela
  const [pending, startTransition] = useTransition();
  // true cuando el formulario de reagendar esta abierto
  const [editing, setEditing] = useState(false);
  // solo el dueno y solo si sigue agendada
  const canReschedule = isOwner && pickup.status === "SCHEDULED";
  const close = useCallback(() => setEditing(false), []);

  // si ya se recogio o termino no hay botones
  if (!isCancellable(pickup.status)) return null;

  // llama la action de cancelar y muestra el toast
  const cancel = () =>
    startTransition(async () => {
      const res = await cancelPickupAction(pickup.id);
      if (res.ok) {
        toast.success(res.message);
      } else {
        toast.error(res.message ?? "No pudimos cancelar la recolección");
      }
    });

  return (
    <div className="flex flex-col gap-3">
      {editing && canReschedule && <RescheduleForm pickup={pickup} onDone={close} />}
      <div className="flex flex-wrap gap-2">
        {canReschedule && !editing && (
          <Button
            variant="secondary"
            icon={<CalendarClock className="size-4" aria-hidden />}
            onClick={() => setEditing(true)}
          >
            Reagendar
          </Button>
        )}
        <ConfirmDialog
          title="¿Cancelar la recolección?"
          description={`Ya no pasaremos el ${formatDate(pickup.scheduledDate)}. Puedes agendar otra cuando quieras.`}
          confirmLabel="Sí, cancelar"
          onConfirm={cancel}
          trigger={(open) => (
            <Button
              variant="ghost"
              className="text-danger hover:bg-danger-50"
              loading={pending}
              icon={<XCircle className="size-4" aria-hidden />}
              onClick={open}
            >
              Cancelar recolección
            </Button>
          )}
        />
      </div>
    </div>
  );
}

// formulario para reagendar: nuevo dia, franja y notas
function RescheduleForm({ pickup, onDone }: { pickup: Pickup; onDone: () => void }) {
  // le pasamos el id de la recoleccion a la action
  const rescheduleThis = reschedulePickupAction.bind(null, pickup.id);
  const [state, action] = useActionState(rescheduleThis, initialFormState);
  useActionToast(state);
  // si se guardo bien cierra el formulario
  useEffect(() => {
    if (state.ok) onDone();
  }, [state, onDone]);

  return (
    <Card>
      <form action={action} className="flex flex-col gap-4" noValidate>
        <h2 className="text-lg font-semibold">Reagendar</h2>
        <FormError message={state.ok ? undefined : state.message} />
        <SelectField
          label="Nuevo día"
          name="scheduledDate"
          defaultValue={state.values?.scheduledDate ?? ""}
          options={[
            { value: "", label: "Sin cambiar" },
            ...schedulableDays().map((d) => ({ value: d, label: formatDate(d) })),
          ]}
          error={state.errors?.scheduledDate}
        />
        <SelectField
          label="Nueva franja"
          name="timeSlot"
          defaultValue={state.values?.timeSlot ?? ""}
          options={[
            { value: "", label: "Sin cambiar" },
            ...TIME_SLOTS.map((s) => ({ value: s, label: TIME_SLOT_LABEL[s] })),
          ]}
          error={state.errors?.timeSlot}
        />
        <TextAreaField
          label="Indicaciones (opcional)"
          name="notes"
          maxLength={250}
          defaultValue={state.values?.notes ?? pickup.notes ?? ""}
          error={state.errors?.notes}
        />
        <div className="flex gap-2">
          <SubmitButton fullWidth={false} size="md">
            Guardar cambios
          </SubmitButton>
          <Button type="button" variant="ghost" onClick={onDone}>
            Cerrar
          </Button>
        </div>
      </form>
    </Card>
  );
}
