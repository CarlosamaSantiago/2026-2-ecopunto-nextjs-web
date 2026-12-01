import { NextResponse, type NextRequest } from "next/server";
import { decodeJwt, isExpired } from "@/lib/jwt";
import { AUTH_PAGES, HOME_PATH, canAccess, homeFor, isPrivatePath } from "@/lib/routes";

/**
 * Primera barrera (antes de renderizar):
 *  1. Ruta privada sin sesión       -> /login?from=...
 *  2. Ruta de rol sin el rol         -> su inicio (ciudadano /inicio, admin /admin, operador /operador)
 *  3. /login o /registro con sesión  -> /inicio
 *  4. /sesion-expirada               -> borra la cookie y va a /login?motivo=sesion
 *
 * Segunda barrera: requireUser()/requireRole() en cada página.
 * Tercera (la real): el backend valida el JWT en cada request.
 * Las reglas viven en lib/routes.ts.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Las Server Actions llegan como POST a la ruta; la acción decide qué hacer.
  if (request.headers.has("next-action")) return NextResponse.next();

  // El API rechazó el token (ver lib/api/client.ts): borrar la cookie y volver al login.
  // Se hace aquí porque funciona igual si llegamos desde una página o desde una Server Action.
  if (pathname === "/sesion-expirada") {
    const res = NextResponse.redirect(new URL("/login?motivo=sesion", request.url));
    res.cookies.delete("token");
    return res;
  }

  const token = request.cookies.get("token")?.value;
  const payload = token ? decodeJwt(token) : null;
  const user = payload && !isExpired(payload) ? payload : null;

  if (!user && isPrivatePath(pathname)) {
    const url = new URL("/login", request.url);
    url.searchParams.set("from", pathname + search);
    const res = NextResponse.redirect(url);
    if (token) res.cookies.delete("token"); // token vencido o corrupto
    return res;
  }

  if (user && !canAccess(pathname, user.roles)) {
    return NextResponse.redirect(new URL(homeFor(user.roles), request.url));
  }

  if (user && AUTH_PAGES.includes(pathname)) {
    return NextResponse.redirect(new URL(HOME_PATH, request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Todo menos estáticos, imágenes y archivos con extensión.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
