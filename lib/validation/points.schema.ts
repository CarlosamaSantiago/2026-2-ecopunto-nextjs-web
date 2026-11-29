import { z } from "zod";

/**
 * 👤 Joshua — Zod de puntos, entregas y direcciones.
 * Mismas reglas que los DTOs del backend (collection-point.dto.ts, address.dto.ts).
 */

const optionalText = z
  .string()
  .trim()
  .transform((v) => v || undefined)
  .optional();

const HOUR = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Viene de un <input type="number">: "" → error claro, "3,45" → 3.45 */
const coordinate = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, `Escribe la ${label}`)
    .transform((v) => Number(v.replace(",", ".")))
    .pipe(
      z
        .number({ error: `La ${label} debe ser un número` })
        .min(min, `La ${label} debe estar entre ${min} y ${max}`)
        .max(max, `La ${label} debe estar entre ${min} y ${max}`),
    );

export const openingHourSchema = z
  .object({
    day: z.number().int().min(0).max(6),
    opens: z.string().regex(HOUR, "Hora inválida"),
    closes: z.string().regex(HOUR, "Hora inválida"),
  })
  .refine((h) => h.opens !== h.closes, { message: "La hora de apertura y cierre no pueden ser iguales" });

export const pointSchema = z.object({
  name: z.string().trim().min(3, "El nombre debe tener al menos 3 letras"),
  description: optionalText,
  address: z.string().trim().min(3, "Escribe la dirección"),
  neighborhood: z.string().trim().min(2, "Escribe el barrio"),
  city: optionalText,
  latitude: coordinate("latitud", -90, 90),
  longitude: coordinate("longitud", -180, 180),
  phone: optionalText,
  categoryIds: z.array(z.uuid()).min(1, "Elige al menos una categoría"),
  openingHours: z.array(openingHourSchema),
});

export type PointFormInput = z.input<typeof pointSchema>;
export type PointFormOutput = z.output<typeof pointSchema>;

/**
 * Convierte el FormData del formulario de punto al objeto que valida pointSchema:
 *   categoryIds (checkbox múltiple) y por cada día `day-N` (checkbox) + `opens-N` / `closes-N`.
 */
export function pointFormDataToInput(formData: FormData): PointFormInput {
  const text = (k: string) => String(formData.get(k) ?? "");
  const openingHours = [0, 1, 2, 3, 4, 5, 6]
    .filter((day) => formData.get(`day-${day}`) === "on")
    .map((day) => ({ day, opens: text(`opens-${day}`), closes: text(`closes-${day}`) }));
  return {
    name: text("name"),
    description: text("description"),
    address: text("address"),
    neighborhood: text("neighborhood"),
    city: text("city"),
    latitude: text("latitude"),
    longitude: text("longitude"),
    phone: text("phone"),
    categoryIds: formData.getAll("categoryIds").map(String),
    openingHours,
  };
}

const email = z.string().trim().toLowerCase().pipe(z.email("Escribe un correo válido"));

export const dropOffSchema = z.object({
  pointId: z.uuid("Elige el punto"),
  userEmail: email,
  categoryId: z.uuid("Elige la categoría"),
  quantity: z
    .string()
    .trim()
    .min(1, "Escribe la cantidad")
    .transform((v) => Number(v.replace(",", ".")))
    .pipe(
      z
        .number({ error: "La cantidad debe ser un número" })
        .positive("La cantidad debe ser mayor que 0")
        .max(10_000, "Revisa la cantidad"),
    ),
});

export const addressSchema = z.object({
  label: z.string().trim().min(2, "Mínimo 2 letras").max(30, "Máximo 30 caracteres"),
  line: z.string().trim().min(5, "Escribe la dirección completa"),
  neighborhood: optionalText,
  isDefault: z
    .union([z.literal("on"), z.literal("")])
    .optional()
    .transform((v) => v === "on"),
});
