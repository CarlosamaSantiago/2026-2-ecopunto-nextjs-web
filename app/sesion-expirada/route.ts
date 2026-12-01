import { NextResponse, type NextRequest } from "next/server";
import { TOKEN_COOKIE } from "@/lib/session";

/**
 * El API rechazó el token (401): se cerró la sesión en otro dispositivo, cambió
 * JWT_SECRET o el usuario ya no existe (ej. se volvió a correr el seed).
 * Normalmente proxy.ts atiende esta ruta antes de llegar aquí; este handler es el
 * respaldo: borra la cookie y manda al login con un aviso.
 */
export function GET(request: NextRequest) {
  const res = NextResponse.redirect(new URL("/login?motivo=sesion", request.url));
  res.cookies.delete(TOKEN_COOKIE);
  return res;
}
