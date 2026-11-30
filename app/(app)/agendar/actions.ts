"use server";

import { revalidatePath } from "next/cache";
import { createPickup, type CreatePickupInput } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import { requireUser } from "@/lib/session";
import { fieldErrors } from "@/lib/validation/auth.schema";
import { createPickupSchema, pickupFormDataToInput } from "@/lib/validation/pickups.schema";

/**
 * 👤 María José — Server Action del paso 2: valida con Zod y llama POST /pickups.
 * Corre en el servidor: el JWT sale de la cookie httpOnly, nunca pasa por el navegador.
 */
export async function createPickupAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const input = pickupFormDataToInput(formData);
  // Lo que eligió, para no borrarle el formulario si algo falla.
  const values = {
    scheduledDate: input.scheduledDate,
    timeSlot: input.timeSlot,
    addressId: input.addressId,
    notes: input.notes ?? "",
  };

  const parsed = createPickupSchema.safeParse(input);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  try {
    const pickup = await createPickup(parsed.data as CreatePickupInput);
    revalidatePath("/recolecciones");
    return { ok: true, message: "¡Recolección agendada!", values: { pickupId: pickup.id } };
  } catch (error) {
    // Ej.: 404 "Dirección no encontrada", 400 "La fecha no puede estar en el pasado"
    return { message: toUserMessage(error), values };
  }
}
