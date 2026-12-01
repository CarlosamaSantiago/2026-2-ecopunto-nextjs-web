"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Gift, House, ShieldCheck, User } from "lucide-react";
import { BrandName } from "@/components/layout/Brand";
import { RoleGate } from "@/components/session/RoleGate";
import { useSessionStore } from "@/store/session.store";
import { cn } from "@/lib/utils";

/**
 * Navegación principal: Inicio · Agendar · Recompensas · Perfil.
 * Celular: barra fija abajo (como el Figma). Escritorio (md+): barra arriba con
 * el logo y los accesos a los paneles según el rol.
 */
const items = [
  { href: "/inicio", label: "Inicio", icon: House },
  { href: "/agendar", label: "Agendar", icon: CalendarDays, citizenOnly: true },
  { href: "/recompensas", label: "Recompensas", icon: Gift },
  { href: "/perfil", label: "Perfil", icon: User },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const isCitizen = useSessionStore((s) => !!s.user?.roles.includes("citizen"));

  return (
    <nav
      aria-label="Navegación principal"
      className="border-line fixed inset-x-0 bottom-0 z-[1000] border-t bg-white/95 backdrop-blur md:sticky md:top-0 md:bottom-auto md:border-t-0 md:border-b"
    >
      <div className="mx-auto flex max-w-md items-center md:max-w-4xl md:justify-between md:px-8 md:py-2">
        <Link href="/inicio" className="text-brand-700 hidden md:block">
          <BrandName className="text-2xl" />
        </Link>
        <ul className="flex flex-1 justify-around px-2 pt-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] md:flex-none md:gap-1 md:p-0">
          {items.map(({ href, label, icon: Icon, ...item }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            // Agendar solo lo ve el ciudadano (admin y operador gestionan desde su panel)
            if ("citizenOnly" in item && !isCitizen) return null;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold",
                    "md:hover:bg-brand-50 md:flex-row md:gap-2 md:px-3 md:py-2 md:text-sm",
                    active ? "text-brand-700 md:bg-brand-50" : "text-ink-500",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-7 w-12 place-items-center rounded-full md:size-auto",
                      active && "bg-brand-50",
                    )}
                  >
                    <Icon className="size-5" aria-hidden />
                  </span>
                  {label}
                </Link>
              </li>
            );
          })}
          <RoleGate roles={["admin", "operator"]}>
            <li className="hidden md:block">
              <PanelLink />
            </li>
          </RoleGate>
        </ul>
      </div>
    </nav>
  );
}

/** Solo escritorio: acceso directo al panel (admin → /admin, operador → /operador). */
function PanelLink() {
  const className =
    "border-brand-700 text-brand-700 hover:bg-brand-50 ml-2 flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold";
  return (
    <RoleGate
      roles={["admin"]}
      fallback={
        <Link href="/operador" className={className}>
          <ShieldCheck className="size-4" aria-hidden /> Panel de operador
        </Link>
      }
    >
      <Link href="/admin" className={className}>
        <ShieldCheck className="size-4" aria-hidden /> Panel de administración
      </Link>
    </RoleGate>
  );
}
