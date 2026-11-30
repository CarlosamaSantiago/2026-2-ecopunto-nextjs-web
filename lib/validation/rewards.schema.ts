import { z } from "zod";
import { REWARD_ICONS } from "@/lib/rewards";

/**
 * 👤 María José — Zod del formulario de cupón (mismas reglas que CreateRewardDto del backend).
 * No hay "activo/inactivo": GET /rewards solo devuelve los activos, así que desactivar = Eliminar.
 */

const optionalText = z
  .string()
  .trim()
  .transform((v) => v || undefined)
  .optional();

/** Un <input type="number"> llega como texto: "" → error claro, "1.500" → 1500. */
const integer = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Escribe ${label}`)
    .transform((v) => Number(v.replace(/\./g, "")))
    .pipe(
      z
        .number({ error: `${label[0].toUpperCase()}${label.slice(1)} debe ser un número` })
        .int("Sin decimales"),
    );

export const rewardSchema = z.object({
  title: z.string().trim().min(3, "El título debe tener al menos 3 letras"),
  description: optionalText,
  cost: integer("el costo").pipe(z.number().positive("El costo debe ser mayor que 0")),
  partner: optionalText,
  icon: z.enum(REWARD_ICONS, { error: "Elige un ícono" }),
  // Vacío = ilimitado (null). Si escribe algo, entero ≥ 0.
  stock: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : Number(v)))
    .pipe(
      z.number({ error: "El stock debe ser un número" }).int("Sin decimales").min(0, "Mínimo 0").nullable(),
    ),
});

export type RewardFormOutput = z.output<typeof rewardSchema>;

export function rewardFormDataToInput(formData: FormData) {
  const text = (k: string) => String(formData.get(k) ?? "");
  return {
    title: text("title"),
    description: text("description"),
    cost: text("cost"),
    partner: text("partner"),
    icon: text("icon"),
    stock: text("stock"),
  };
}
