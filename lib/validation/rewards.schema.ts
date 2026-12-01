import { z } from "zod";
import { REWARD_ICONS } from "@/lib/rewards";

// validaciones del formulario de cupon, mismas reglas que el backend

// texto opcional, si queda vacio es undefined
const optionalText = z
  .string()
  .trim()
  .transform((v) => v || undefined)
  .optional();

// numero entero que llega como texto: "1.500" -> 1500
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

// campos del cupon
export const rewardSchema = z.object({
  title: z.string().trim().min(3, "El título debe tener al menos 3 letras"),
  description: optionalText,
  cost: integer("el costo").pipe(z.number().positive("El costo debe ser mayor que 0")),
  partner: optionalText,
  icon: z.enum(REWARD_ICONS, { error: "Elige un ícono" }),
  // stock vacio es ilimitado (null), si no un entero desde 0
  stock: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : Number(v)))
    .pipe(
      z.number({ error: "El stock debe ser un número" }).int("Sin decimales").min(0, "Mínimo 0").nullable(),
    ),
});

export type RewardFormOutput = z.output<typeof rewardSchema>;

// pasa el formulario a un objeto de textos
export function rewardFormDataToInput(formData: FormData) {
  const text = (key: string) => String(formData.get(key) ?? "");
  return {
    title: text("title"),
    description: text("description"),
    cost: text("cost"),
    partner: text("partner"),
    icon: text("icon"),
    stock: text("stock"),
  };
}
