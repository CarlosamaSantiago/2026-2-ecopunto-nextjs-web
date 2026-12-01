import "server-only";
import axios, { isAxiosError } from "axios";
import { redirect, unstable_rethrow } from "next/navigation";
import type { ApiErrorBody } from "@/types/api";
import { deleteSession, getToken } from "@/lib/session";

/**
 * Error normalizado del backend. Nest devuelve { statusCode, message, error };
 * cuando falla la validación de un DTO, message es un arreglo.
 */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details: string[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Cliente HTTP. SOLO se usa en el servidor (Server Components y Server Actions):
 * así el token nunca toca JavaScript del navegador (cookie httpOnly).
 */
export const http = axios.create({
  baseURL: process.env.API_URL ?? "http://localhost:4000/api",
  headers: { "Content-Type": "application/json" },
  timeout: 10_000,
});

// POST/PATCH sin cuerpo (ej. http.post("/auth/logout", null)): axios mandaría el texto "null"
// como JSON y Nest responde 400 "null is not valid JSON". Sin data, no se envía cuerpo.
http.interceptors.request.use((config) => {
  if (config.data === null) config.data = undefined;
  return config;
});

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (isAxiosError<ApiErrorBody>(error) && error.response) {
      // 401 con token: la sesión ya no sirve en el API (logout en otro dispositivo,
      // seed nuevo, JWT_SECRET distinto). Se borra la cookie y se va al login.
      // En una Server Action se puede borrar la cookie aquí mismo; al renderizar una
      // página no, así que esa la borra proxy.ts al pasar por /sesion-expirada.
      if (error.response.status === 401 && error.config?.headers?.Authorization) {
        const deleted = await deleteSession().then(
          () => true,
          () => false,
        );
        redirect(deleted ? "/login?motivo=sesion" : "/sesion-expirada");
      }
      const { message } = error.response.data ?? {};
      const details = Array.isArray(message) ? message : [];
      const text = details.length ? details.join(". ") : ((message as string) ?? error.message);
      return Promise.reject(new ApiError(error.response.status, text, details));
    }
    // Backend apagado, timeout, red caída...
    return Promise.reject(
      new ApiError(503, "No pudimos conectarnos con EcoPunto. Intenta de nuevo en un momento."),
    );
  },
);

/** Headers con el JWT de la cookie. Úsenlo en cada llamada protegida. */
export async function authHeaders() {
  const token = await getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/** Convierte cualquier error en un mensaje para mostrar al usuario (toast / form). */
export function toUserMessage(error: unknown): string {
  // Deja pasar el redirect de sesión expirada (y cualquier otro de Next).
  unstable_rethrow(error);
  if (error instanceof ApiError) return error.message;
  return "Ocurrió un error inesperado. Intenta de nuevo.";
}
