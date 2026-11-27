import type { Role } from "@/types/api";

/**
 * Reglas de acceso por ruta. FUENTE ÚNICA: las usan proxy.ts y las Server Actions
 * de login. Si agregan una sección privada nueva, regístrenla aquí.
 */
export const ROLE_ROUTES: { prefix: string; roles: Role[] }[] = [
  { prefix: "/admin", roles: ["admin"] },
  { prefix: "/operador", roles: ["operator", "admin"] },
];

export const PRIVATE_PREFIXES = [
  "/inicio",
  "/buscar",
  "/puntos",
  "/agendar",
  "/recolecciones",
  "/recompensas",
  "/notificaciones",
  "/perfil",
  ...ROLE_ROUTES.map((r) => r.prefix),
];

export const AUTH_PAGES = ["/login", "/registro"];

export const HOME_PATH = "/inicio";

export const matchesPrefix = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

export const isPrivatePath = (pathname: string) => PRIVATE_PREFIXES.some((p) => matchesPrefix(pathname, p));

/** ¿Un usuario con estos roles puede entrar a esta ruta? */
export function canAccess(pathname: string, roles: Role[]): boolean {
  const rule = ROLE_ROUTES.find((r) => matchesPrefix(pathname, r.prefix));
  return !rule || roles.some((role) => rule.roles.includes(role));
}
