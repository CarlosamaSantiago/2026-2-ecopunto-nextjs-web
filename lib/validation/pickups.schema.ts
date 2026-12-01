import { z } from "zod";
import { isSchedulableDate, MAX_DAYS_AHEAD, QUANTITIES, TIME_SLOTS } from "@/lib/pickups";

// validaciones de recolecciones, mismas reglas que el dto del backend

// formato "2026-12-01"
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

// dia: con formato y entre hoy y hoy + 14
export const scheduledDateSchema = z
  .string({ error: "Elige el día" })
  .regex(ISO_DATE, "Elige el día")
  .refine((d) => isSchedulableDate(d), `Elige un día entre hoy y los próximos ${MAX_DAYS_AHEAD} días`);

// franja: una de las 4
export const timeSlotSchema = z.enum(TIME_SLOTS as [string, ...string[]], { error: "Elige la franja" });

// notas: opcional, maximo 250, si queda vacia se manda undefined
const notesSchema = z
  .string()
  .trim()
  .max(250, "Máximo 250 caracteres")
  .transform((v) => v || undefined)
  .optional();

// una categoria con su cantidad
export const pickupItemSchema = z.object({
  categoryId: z.uuid("Categoría inválida"),
  quantity: z.enum(QUANTITIES as [string, ...string[]], { error: "Elige la cantidad" }),
});

// true si no hay categorias repetidas
function noRepeatedCategories(items: { categoryId: string }[]) {
  const ids = items.map((i) => i.categoryId);
  return new Set(ids).size === ids.length;
}

// agendar
export const createPickupSchema = z.object({
  items: z
    .array(pickupItemSchema, { error: "Elige qué vas a entregar" })
    .min(1, "Elige qué vas a entregar")
    .refine(noRepeatedCategories, { message: "No repitas una categoría" }),
  scheduledDate: scheduledDateSchema,
  timeSlot: timeSlotSchema,
  addressId: z.uuid("Elige una dirección"),
  notes: notesSchema,
});

// reagendar: todo opcional pero hay que cambiar algo
export const reschedulePickupSchema = z
  .object({
    scheduledDate: scheduledDateSchema.optional(),
    timeSlot: timeSlotSchema.optional(),
    notes: notesSchema,
  })
  .refine((v) => v.scheduledDate || v.timeSlot || v.notes, { message: "No cambiaste nada", path: ["form"] });

// pasa el formulario del paso 2 a un objeto (los items llegan como json en un input oculto)
export function pickupFormDataToInput(formData: FormData) {
  let items: unknown = [];
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    items = [];
  }

  // lee un campo de texto del formulario
  const text = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : undefined;
  };

  return {
    items,
    scheduledDate: text("scheduledDate") ?? "",
    timeSlot: text("timeSlot") ?? "",
    addressId: text("addressId") ?? "",
    notes: text("notes"),
  };
}

// admin: asignar operador
export const assignOperatorSchema = z.object({
  operatorId: z.uuid("Elige un operador"),
});
