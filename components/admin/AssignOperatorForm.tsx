"use client";

import { useActionState } from "react";
import { assignOperatorAction } from "@/app/(admin)/admin/recolecciones/actions";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useActionToast } from "@/components/ui/useActionToast";
import { initialFormState } from "@/lib/form-state";
import type { User } from "@/types/api";

/** 👤 María José — select de operadores + botón Asignar, en cada fila del panel admin. */
export function AssignOperatorForm({
  pickupId,
  operators,
  currentOperatorId,
}: {
  pickupId: string;
  operators: Pick<User, "id" | "fullName">[];
  currentOperatorId?: string;
}) {
  const [state, action] = useActionState(assignOperatorAction.bind(null, pickupId), initialFormState);
  useActionToast(state);
  const selectId = `operator-${pickupId}`;

  return (
    <form action={action} className="flex items-center gap-2" noValidate>
      <label htmlFor={selectId} className="sr-only">
        Operador
      </label>
      <select
        id={selectId}
        name="operatorId"
        defaultValue={state.values?.operatorId ?? currentOperatorId ?? ""}
        aria-invalid={!!state.errors?.operatorId}
        className="border-line focus:border-brand-600 focus:ring-brand-100 h-9 rounded-lg border bg-white px-2 text-sm focus:ring-2 focus:outline-none"
      >
        <option value="">Sin asignar</option>
        {operators.map((o) => (
          <option key={o.id} value={o.id}>
            {o.fullName}
          </option>
        ))}
      </select>
      <SubmitButton size="sm" fullWidth={false} variant="secondary">
        Asignar
      </SubmitButton>
    </form>
  );
}
