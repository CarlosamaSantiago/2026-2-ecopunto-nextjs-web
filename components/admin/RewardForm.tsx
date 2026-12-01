"use client";

import { useActionState, useState } from "react";
import { RewardIcon } from "@/components/rewards/RewardIcon";
import { Card } from "@/components/ui/Card";
import { FormError, SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useActionToast } from "@/components/ui/useActionToast";
import { initialFormState, type FormState } from "@/lib/form-state";
import { REWARD_ICONS } from "@/lib/rewards";
import type { Reward } from "@/types/api";

// nombre en espanol de cada icono para el selector
const ICON_LABEL: Record<(typeof REWARD_ICONS)[number], string> = {
  gift: "Regalo",
  tag: "Descuento",
  coffee: "Café",
  ticket: "Boleta",
  sprout: "Árbol",
  leaf: "Planta",
  "shopping-bag": "Bolsa",
};

// formulario de cupon, sirve para crear y para editar
export function RewardForm({
  action,
  reward,
  submitLabel,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  reward?: Reward;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, initialFormState);
  useActionToast(state);
  // valor de un campo: lo que escribio o el valor por defecto
  const v = (k: string, fallback = "") => state.values?.[k] ?? fallback;
  // icono elegido
  const [icon, setIcon] = useState(v("icon", reward?.icon ?? "gift"));

  return (
    <Card className="max-w-2xl">
      <form action={formAction} className="flex flex-col gap-4" noValidate>
        <FormError message={state.ok ? undefined : state.message} />
        <TextField
          label="Título"
          name="title"
          defaultValue={v("title", reward?.title)}
          error={state.errors?.title}
        />
        <TextAreaField
          label="Descripción (opcional)"
          name="description"
          defaultValue={v("description", reward?.description ?? "")}
          error={state.errors?.description}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            label="Costo en EcoPuntos"
            name="cost"
            inputMode="numeric"
            placeholder="500"
            defaultValue={v("cost", reward ? String(reward.cost) : "")}
            error={state.errors?.cost}
          />
          <TextField
            label="Stock (vacío = ilimitado)"
            name="stock"
            inputMode="numeric"
            placeholder="100"
            defaultValue={v("stock", reward?.stock != null ? String(reward.stock) : "")}
            error={state.errors?.stock}
          />
          <TextField
            label="Comercio aliado (opcional)"
            name="partner"
            defaultValue={v("partner", reward?.partner ?? "")}
            error={state.errors?.partner}
          />
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <SelectField
                label="Ícono"
                name="icon"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                options={REWARD_ICONS.map((i) => ({ value: i, label: ICON_LABEL[i] }))}
                error={state.errors?.icon}
              />
            </div>
            <RewardIcon name={icon} className="mb-1" />
          </div>
        </div>
        <SubmitButton className="md:max-w-xs">{submitLabel}</SubmitButton>
      </form>
    </Card>
  );
}
