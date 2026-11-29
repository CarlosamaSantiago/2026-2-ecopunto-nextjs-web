import { z } from "zod";

/**
 * Validación de formularios con Zod. Las mismas reglas del backend
 * (RegisterDto) para que el usuario vea el error ANTES de enviar.
 * Úsenlas en el cliente (onSubmit) y en la Server Action (nunca confiar en el cliente).
 */

/** Primero limpia (trim + minúsculas) y DESPUÉS valida que sea correo. */
const email = z.string().trim().toLowerCase().pipe(z.email("Escribe un correo válido"));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Escribe tu contraseña"),
});

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Tu nombre debe tener al menos 3 letras")
    .max(80, "Máximo 80 caracteres"),
  email,
  password: z
    .string()
    .min(8, "Mínimo 8 caracteres")
    .regex(/[a-z]/, "Debe tener una minúscula")
    .regex(/[A-Z]/, "Debe tener una mayúscula")
    .regex(/\d/, "Debe tener un número"),
});

/** Código TOTP: acepta "123 456" (como lo muestra Google Authenticator). */
export const twoFactorSchema = z.object({
  code: z
    .string()
    .transform((value) => value.replace(/\s/g, ""))
    .pipe(z.string().regex(/^\d{6}$/, "El código tiene 6 dígitos")),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

/** Convierte un error de Zod en { campo: "mensaje" } para pintarlo bajo cada input. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
