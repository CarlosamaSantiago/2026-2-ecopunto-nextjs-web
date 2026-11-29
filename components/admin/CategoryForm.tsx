"use client";

import { useActionState, useEffect, useRef } from "react";
import { createCategoryAction, updateCategoryAction } from "@/app/(admin)/admin/actions";
import { FormError, SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useActionToast } from "@/components/ui/useActionToast";
import { initialFormState } from "@/lib/form-state";
import type { WasteCategory } from "@/types/api";

/** Íconos de lucide que entiende el front (los mismos nombres que guarda el backend). */
export const CATEGORY_ICONS = [
  { value: "battery", label: "🔋 Pila" },
  { value: "smartphone", label: "📱 Celular" },
  { value: "droplet", label: "💧 Gota (aceite)" },
  { value: "lightbulb", label: "💡 Bombillo" },
  { value: "recycle", label: "♻️ Reciclaje" },
  { value: "leaf", label: "🍃 Hoja" },
];

/**
 * 👤 Santiago — Crear (sin category) o editar (con category) una categoría.
 * Mismas reglas que CreateWasteCategoryDto, validadas con Zod en la Server Action.
 */
export function CategoryForm({ category, onDone }: { category?: WasteCategory; onDone?: () => void }) {
  const action = category ? updateCategoryAction.bind(null, category.id) : createCategoryAction;
  const [state, formAction] = useActionState(action, initialFormState);
  const formRef = useRef<HTMLFormElement>(null);
  useActionToast(state);

  useEffect(() => {
    if (!state.ok) return;
    if (!category) formRef.current?.reset(); // al crear, deja el formulario limpio
    onDone?.();
  }, [state, category, onDone]);

  const v = (key: keyof WasteCategory) =>
    state.values?.[key] ?? (category ? String(category[key] ?? "") : undefined);
  const id = (name: string) => (category ? `${name}-${category.id}` : name);

  return (
    <form ref={formRef} action={formAction} className="grid gap-4 sm:grid-cols-2" noValidate>
      {!state.ok && (
        <div className="sm:col-span-2">
          <FormError message={state.message} />
        </div>
      )}
      <TextField
        label="Nombre"
        name="name"
        id={id("name")}
        defaultValue={v("name")}
        error={state.errors?.name}
        placeholder="Aceite de cocina usado"
      />
      <TextField
        label="Slug"
        name="slug"
        id={id("slug")}
        defaultValue={v("slug")}
        error={state.errors?.slug}
        placeholder="aceite"
        hint="Identificador en la URL: minúsculas y guiones"
      />
      <TextField
        label="Descripción corta"
        name="description"
        id={id("description")}
        defaultValue={v("description")}
        error={state.errors?.description}
        placeholder="En botella plástica bien cerrada"
      />
      <div className="grid grid-cols-2 gap-4">
        <SelectField
          label="Ícono"
          name="icon"
          id={id("icon")}
          defaultValue={v("icon") ?? "recycle"}
          options={CATEGORY_ICONS}
          error={state.errors?.icon}
        />
        <TextField
          label="EcoPuntos"
          name="pointsReward"
          id={id("pointsReward")}
          type="number"
          min={0}
          inputMode="numeric"
          defaultValue={v("pointsReward") ?? "50"}
          error={state.errors?.pointsReward}
        />
      </div>
      <div className="sm:col-span-2">
        <TextAreaField
          label="Instrucciones de entrega"
          name="deliveryInstructions"
          id={id("deliveryInstructions")}
          defaultValue={v("deliveryInstructions")}
          error={state.errors?.deliveryInstructions}
          placeholder="Entrega el aceite frío en una botella plástica bien cerrada…"
        />
      </div>
      <div className="sm:col-span-2">
        <SubmitButton size="md" fullWidth={false}>
          {category ? "Guardar cambios" : "Crear categoría"}
        </SubmitButton>
      </div>
    </form>
  );
}
