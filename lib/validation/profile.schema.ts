import { z } from "zod";

/**
 * 👤 Santiago — Validaciones de perfil y administración de usuarios/categorías.
 * Mismas reglas que los DTOs del backend (UpdateProfileDto, UpdateUserRolesDto,
 * CreateWasteCategoryDto) para mostrar el error antes de enviar.
 */

export const ROLE_OPTIONS = ["citizen", "operator", "admin"] as const;

export const ROLE_LABEL: Record<(typeof ROLE_OPTIONS)[number], string> = {
  citizen: "Ciudadano",
  operator: "Operador",
  admin: "Administrador",
};

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Tu nombre debe tener al menos 3 letras")
    .max(80, "Máximo 80 caracteres"),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^\+?[\d\s-]{7,20}$/.test(v),
      "Escribe un teléfono válido (ej. +57 300 000 0000)",
    ),
});

/** Checkboxes de roles: FormData trae varios "roles". */
export const rolesSchema = z.object({
  roles: z.array(z.enum(ROLE_OPTIONS)).min(1, "Elige al menos un rol"),
});

export const categorySchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Solo minúsculas, números y guiones (ej. aceite)"),
  name: z.string().trim().min(3, "Mínimo 3 caracteres"),
  description: z.string().trim().min(3, "Escribe una descripción corta"),
  deliveryInstructions: z.string().trim().min(10, "Explica cómo entregar este residuo"),
  icon: z.string().trim().min(1, "Elige un ícono"),
  pointsReward: z.coerce
    .number({ error: "Escribe un número" })
    .int("Debe ser un número entero")
    .min(0, "No puede ser negativo")
    .max(10_000, "Máximo 10.000"),
});

export type CategoryFormInput = z.infer<typeof categorySchema>;
