"use server";

import { revalidatePath } from "next/cache";
import { assignPickupOperator } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import { requireRole } from "@/lib/session";
import { fieldErrors } from "@/lib/validation/auth.schema";
import { assignOperatorSchema } from "@/lib/validation/pickups.schema";

// el admin le asigna un operador a una recoleccion
export async function assignOperatorAction(
  pickupId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");

  // operador elegido en el select
  const values = { operatorId: String(formData.get("operatorId") ?? "") };

  // valida que haya elegido uno
  const parsed = assignOperatorSchema.safeParse(values);
  if (!parsed.success) {
    const errors = fieldErrors(parsed.error);
    return { errors, message: errors.operatorId, values };
  }

  try {
    const pickup = await assignPickupOperator(pickupId, parsed.data.operatorId);
    // refresca el panel admin y el del operador
    revalidatePath("/admin/recolecciones");
    revalidatePath("/operador");
    return { ok: true, message: `Asignada a ${pickup.operator?.fullName ?? "el operador"}`, values };
  } catch (error) {
    // ej: el usuario no es operador o la recoleccion ya termino
    return { message: toUserMessage(error), values };
  }
}
