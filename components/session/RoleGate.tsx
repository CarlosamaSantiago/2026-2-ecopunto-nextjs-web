"use client";

import type { ReactNode } from "react";
import { useSessionStore } from "@/store/session.store";
import type { Role } from "@/types/api";

/**
 * Muestra u oculta elementos según el rol (lo pide el taller).
 *
 *   <RoleGate roles={["admin"]}><Button>Eliminar</Button></RoleGate>
 *   <RoleGate roles={["operator", "admin"]} fallback={<p>Solo operadores</p>}>...</RoleGate>
 *
 * ⚠️ Esto es solo UI. La seguridad real está en requireRole() (servidor),
 * en proxy.ts y en el backend.
 */
export function RoleGate({
  roles,
  children,
  fallback = null,
}: {
  roles: Role[];
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const allowed = useSessionStore((s) => !!s.user?.roles.some((r) => roles.includes(r)));
  return <>{allowed ? children : fallback}</>;
}
