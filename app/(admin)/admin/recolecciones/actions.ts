"use server";

import { revalidatePath } from "next/cache";
import { assignPickupOperator } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import { requireRole } from "@/lib/session";
import { fieldErrors } from "@/lib/validation/auth.schema";
import { assignOperatorSchema } from "@/lib/validation/pickups.schema";

/** 👤 María José — el admin asigna el reciclador de una recolección. */
export async function assignOperatorAction(
  pickupId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const values = { operatorId: String(formData.get("operatorId") ?? "") };
  const parsed = assignOperatorSchema.safeParse(values);
  if (!parsed.success) {
    const errors = fieldErrors(parsed.error);
    return { errors, message: errors.operatorId, values };
  }

  try {
    const pickup = await assignPickupOperator(pickupId, parsed.data.operatorId);
    revalidatePath("/admin/recolecciones");
    revalidatePath("/operador");
    return { ok: true, message: `Asignada a ${pickup.operator?.fullName ?? "el operador"}`, values };
  } catch (error) {
    // Ej.: 400 "El usuario no tiene rol operator" / "No se puede asignar operador a una recolección finalizada"
    return { message: toUserMessage(error), values };
  }
}
