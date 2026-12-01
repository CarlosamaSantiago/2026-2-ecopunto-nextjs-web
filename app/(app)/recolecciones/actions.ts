"use server";

import { revalidatePath } from "next/cache";
import { cancelPickup, reschedulePickup } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import { requireUser } from "@/lib/session";
import type { TimeSlot } from "@/types/api";
import { fieldErrors } from "@/lib/validation/auth.schema";
import { reschedulePickupSchema } from "@/lib/validation/pickups.schema";

// acciones del seguimiento: cancelar y reagendar

// vuelve a cargar la lista y el detalle
function refresh(id: string) {
  revalidatePath("/recolecciones");
  revalidatePath(`/recolecciones/${id}`);
  revalidatePath("/admin/recolecciones");
  revalidatePath(`/admin/recolecciones/${id}`);
}

// cancelar una recoleccion
export async function cancelPickupAction(id: string): Promise<FormState> {
  await requireUser();
  try {
    await cancelPickup(id);
  } catch (error) {
    // si ya no se puede cancelar el api responde 400 y se muestra el mensaje
    return { message: toUserMessage(error) };
  }
  refresh(id);
  return { ok: true, message: "Recolección cancelada" };
}

// reagendar: cambiar dia, franja o notas
export async function reschedulePickupAction(
  id: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireUser();
  // lee un campo, si esta vacio es undefined ("sin cambiar")
  const text = (key: string) => String(formData.get(key) ?? "").trim() || undefined;
  const scheduledDate = text("scheduledDate");
  const timeSlot = text("timeSlot");
  const notes = text("notes");

  // lo que escribio, para no borrarle el formulario
  const values = {
    scheduledDate: scheduledDate ?? "",
    timeSlot: timeSlot ?? "",
    notes: String(formData.get("notes") ?? ""),
  };

  // valida (tiene que cambiar algo)
  const parsed = reschedulePickupSchema.safeParse({ scheduledDate, timeSlot, notes });
  if (!parsed.success) {
    const errors = fieldErrors(parsed.error);
    return { errors, message: errors.form, values };
  }

  try {
    // manda los cambios al api
    await reschedulePickup(id, { ...parsed.data, timeSlot: parsed.data.timeSlot as TimeSlot | undefined });
  } catch (error) {
    return { message: toUserMessage(error), values };
  }
  refresh(id);
  return { ok: true, message: "Recolección reagendada" };
}
