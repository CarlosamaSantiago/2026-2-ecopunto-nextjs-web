"use server";

import { revalidatePath } from "next/cache";
import { createPickup, type CreatePickupInput } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import { requireUser } from "@/lib/session";
import { fieldErrors } from "@/lib/validation/auth.schema";
import { createPickupSchema, pickupFormDataToInput } from "@/lib/validation/pickups.schema";

// se ejecuta al confirmar el paso 2: valida y crea la recoleccion en el api
export async function createPickupAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();

  // pasa el formulario a un objeto
  const input = pickupFormDataToInput(formData);

  // lo que eligio, para no borrarle el formulario si algo falla
  const values = {
    scheduledDate: input.scheduledDate,
    timeSlot: input.timeSlot,
    addressId: input.addressId,
    notes: input.notes ?? "",
  };

  // valida con zod, si falla devuelve los errores de cada campo
  const parsed = createPickupSchema.safeParse(input);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  try {
    // crea la recoleccion
    const pickup = await createPickup(parsed.data as CreatePickupInput);
    // refresca la lista de mis recolecciones
    revalidatePath("/recolecciones");
    // devuelve el id para ir al seguimiento
    return { ok: true, message: "¡Recolección agendada!", values: { pickupId: pickup.id } };
  } catch (error) {
    // muestra el mensaje del api (ej: direccion no encontrada)
    return { message: toUserMessage(error), values };
  }
}
