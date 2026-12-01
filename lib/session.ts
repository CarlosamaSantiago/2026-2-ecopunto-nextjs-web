import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Role } from "@/types/api";
import { decodeJwt, hasRole, isExpired, toSessionUser, type SessionUser } from "./jwt";
import { homeFor } from "./routes";

export const TOKEN_COOKIE = "token";
const TWO_HOURS = 60 * 60 * 2; // igual a JWT_EXPIRES_IN del backend

export async function createSession(token: string) {
  (await cookies()).set(TOKEN_COOKIE, token, {
    httpOnly: true, // JS del navegador no puede leerla (protege de XSS)
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TWO_HOURS,
  });
}

export async function deleteSession() {
  (await cookies()).delete(TOKEN_COOKIE);
}

export async function getToken() {
  return (await cookies()).get(TOKEN_COOKIE)?.value;
}

/** Usuario de la sesión (o null). connection() = siempre en request-time (cacheComponents). */
export async function getSessionUser(): Promise<SessionUser | null> {
  const token = await getToken();
  const payload = token ? decodeJwt(token) : null;
  if (!payload) return null;
  await connection();
  if (isExpired(payload)) return null;
  return toSessionUser(payload);
}

/** Para páginas/acciones protegidas: redirige a /login si no hay sesión. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

/** Para páginas/acciones de un rol: si no lo tiene, lo manda a su inicio (homeFor). */
export async function requireRole(...roles: Role[]): Promise<SessionUser> {
  const user = await requireUser();
  if (!hasRole(user, ...roles)) redirect(homeFor(user.roles));
  return user;
}
