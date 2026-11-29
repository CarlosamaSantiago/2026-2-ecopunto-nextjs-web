"use client";

import { useActionState, useState } from "react";
import { Mail } from "lucide-react";
import { registerDropOffAction } from "@/app/(operator)/operador/entregas/actions";
import { Card } from "@/components/ui/Card";
import { FormError, SelectField, TextField } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useActionToast } from "@/components/ui/useActionToast";
import { initialFormState } from "@/lib/form-state";
import type { CollectionPoint } from "@/types/api";

/**
 * 👤 Joshua — Registrar entrega en punto (panel del operador).
 * Las categorías se filtran según lo que recibe el punto elegido.
 */
export function DropOffForm({ points }: { points: CollectionPoint[] }) {
  const [state, action] = useActionState(registerDropOffAction, initialFormState);
  useActionToast(state);

  const [pointId, setPointId] = useState(state.values?.pointId ?? points[0]?.id ?? "");
  const point = points.find((p) => p.id === pointId);
  const categories = point?.categories ?? [];

  return (
    <Card className="max-w-xl">
      <form action={action} className="flex flex-col gap-4" noValidate>
        <FormError message={state.ok ? undefined : state.message} />
        {state.ok && state.message && (
          <p role="status" className="bg-brand-50 text-brand-700 rounded-xl px-4 py-3 text-sm font-semibold">
            {state.message}
          </p>
        )}
        <SelectField
          label="Punto"
          name="pointId"
          value={pointId}
          onChange={(e) => setPointId(e.target.value)}
          options={points.map((p) => ({ value: p.id, label: `${p.name} · ${p.neighborhood}` }))}
          hint="Solo puedes registrar entregas en el punto que operas."
          error={state.errors?.pointId}
        />
        <TextField
          label="Correo del ciudadano"
          name="userEmail"
          type="email"
          autoComplete="off"
          placeholder="camila@ecopunto.co"
          icon={<Mail className="size-4" />}
          defaultValue={state.values?.userEmail}
          error={state.errors?.userEmail}
        />
        <SelectField
          key={pointId}
          label="Qué entregó"
          name="categoryId"
          defaultValue={state.values?.categoryId}
          options={categories.map((c) => ({
            value: c.id,
            label: `${c.name} (+${c.pointsReward} EcoPuntos)`,
          }))}
          error={state.errors?.categoryId}
        />
        <TextField
          label="Cantidad"
          name="quantity"
          inputMode="decimal"
          placeholder="3"
          hint="Unidades (pilas), litros (aceite) o aparatos (electrónicos)."
          defaultValue={state.values?.quantity}
          error={state.errors?.quantity}
        />
        <SubmitButton>Registrar entrega</SubmitButton>
      </form>
    </Card>
  );
}
