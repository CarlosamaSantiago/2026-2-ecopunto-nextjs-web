import { z } from "zod";
import { isSchedulableDate, MAX_DAYS_AHEAD, QUANTITIES, TIME_SLOTS } from "@/lib/pickups";

/**
 * 👤 María José — Zod de recolecciones.
 * Mismas reglas y mensajes que CreatePickupDto / ReschedulePickupDto del backend.
 */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const scheduledDateSchema = z
  .string({ error: "Elige el día" })
  .regex(ISO_DATE, "Elige el día")
  .refine((d) => isSchedulableDate(d), `Elige un día entre hoy y los próximos ${MAX_DAYS_AHEAD} días`);

export const timeSlotSchema = z.enum(TIME_SLOTS as [string, ...string[]], { error: "Elige la franja" });

const notesSchema = z
  .string()
  .trim()
  .max(250, "Máximo 250 caracteres")
  .transform((v) => v || undefined)
  .optional();

export const pickupItemSchema = z.object({
  categoryId: z.uuid("Categoría inválida"),
  quantity: z.enum(QUANTITIES as [string, ...string[]], { error: "Elige la cantidad" }),
});

export const createPickupSchema = z.object({
  items: z
    .array(pickupItemSchema, { error: "Elige qué vas a entregar" })
    .min(1, "Elige qué vas a entregar")
    .refine((items) => new Set(items.map((i) => i.categoryId)).size === items.length, {
      message: "No repitas una categoría",
    }),
  scheduledDate: scheduledDateSchema,
  timeSlot: timeSlotSchema,
  addressId: z.uuid("Elige una dirección"),
  notes: notesSchema,
});

export const reschedulePickupSchema = z
  .object({
    scheduledDate: scheduledDateSchema.optional(),
    timeSlot: timeSlotSchema.optional(),
    notes: notesSchema,
  })
  .refine((v) => v.scheduledDate || v.timeSlot || v.notes, { message: "No cambiaste nada", path: ["form"] });

/** El paso 2 manda los items del borrador como JSON en un input oculto. */
export function pickupFormDataToInput(formData: FormData) {
  let items: unknown = [];
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    items = [];
  }
  const text = (k: string) => {
    const v = formData.get(k);
    return typeof v === "string" ? v : undefined;
  };
  return {
    items,
    scheduledDate: text("scheduledDate") ?? "",
    timeSlot: text("timeSlot") ?? "",
    addressId: text("addressId") ?? "",
    notes: text("notes"),
  };
}

/** Panel admin: asignar reciclador/operador (PATCH /pickups/:id/assign). */
export const assignOperatorSchema = z.object({
  operatorId: z.uuid("Elige un operador"),
});
