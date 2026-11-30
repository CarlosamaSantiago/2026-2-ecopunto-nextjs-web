"use server";

import { revalidatePath } from "next/cache";
import { cancelPickup, reschedulePickup } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import { requireUser } from "@/lib/session";
import type { TimeSlot } from "@/types/api";
import { fieldErrors } from "@/lib/validation/auth.schema";
import { reschedulePickupSchema } from "@/lib/validation/pickups.schema";

/** 👤 María José — acciones del seguimiento: cancelar y reagendar (PATCH /pickups/:id...). */

function refresh(id: string) {
  revalidatePath("/recolecciones");
  revalidatePath(`/recolecciones/${id}`);
}

export async function cancelPickupAction(id: string): Promise<FormState> {
  await requireUser();
  try {
    await cancelPickup(id);
  } catch (error) {
    // Ej.: 400 "No se puede pasar de PICKED_UP a CANCELLED"
    return { message: toUserMessage(error) };
  }
  refresh(id);
  return { ok: true, message: "Recolección cancelada" };
}

export async function reschedulePickupAction(
  id: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireUser();
  // "" en un select = "no cambiar" → undefined
  const text = (k: string) => String(formData.get(k) ?? "").trim() || undefined;
  const values = {
    scheduledDate: text("scheduledDate") ?? "",
    timeSlot: text("timeSlot") ?? "",
    notes: String(formData.get("notes") ?? ""),
  };
  const parsed = reschedulePickupSchema.safeParse({
    scheduledDate: text("scheduledDate"),
    timeSlot: text("timeSlot"),
    notes: text("notes"),
  });
  if (!parsed.success) {
    const errors = fieldErrors(parsed.error);
    return { errors, message: errors.form, values };
  }

  try {
    await reschedulePickup(id, { ...parsed.data, timeSlot: parsed.data.timeSlot as TimeSlot | undefined });
  } catch (error) {
    return { message: toUserMessage(error), values };
  }
  refresh(id);
  return { ok: true, message: "Recolección reagendada" };
}
