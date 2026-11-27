import type { Role } from "@/types/api";

/** Payload que firma el backend (auth/interfaces/jwt-payload.interface.ts). */
export interface JwtPayload {
  id: string;
  email: string;
  fullName: string;
  roles: Role[];
  exp: number;
}

export type SessionUser = Pick<JwtPayload, "id" | "email" | "fullName" | "roles">;

/**
 * Lee el payload SIN verificar la firma (eso lo hace el backend en cada request).
 * Sirve para mostrar el nombre y decidir qué mostrar según el rol.
 * Funciona en servidor, navegador y proxy (usa atob, no Buffer).
 */
export function decodeJwt(token: string): JwtPayload | null {
  const [, payload] = token.split(".");
  if (!payload) return null;
  try {
    // base64url -> base64 -> bytes -> UTF-8 (para tildes: "Rodríguez")
    const binary = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes));
    const valid =
      typeof data.id === "string" &&
      typeof data.email === "string" &&
      Array.isArray(data.roles) &&
      typeof data.exp === "number";
    return valid ? (data as JwtPayload) : null;
  } catch {
    return null;
  }
}

export function isExpired(payload: Pick<JwtPayload, "exp">, now = Date.now()): boolean {
  return payload.exp * 1000 <= now;
}

export function toSessionUser(payload: JwtPayload): SessionUser {
  return { id: payload.id, email: payload.email, fullName: payload.fullName, roles: payload.roles };
}

export function hasRole(user: Pick<SessionUser, "roles"> | null, ...roles: Role[]): boolean {
  return !!user && user.roles.some((r) => roles.includes(r));
}
