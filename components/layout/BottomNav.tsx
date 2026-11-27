"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Gift, House, User } from "lucide-react";
import { cn } from "@/lib/utils";

/** Barra inferior del Figma: Inicio · Agendar · Recompensas · Perfil */
const items = [
  { href: "/inicio", label: "Inicio", icon: House },
  { href: "/agendar", label: "Agendar", icon: CalendarDays },
  { href: "/recompensas", label: "Recompensas", icon: Gift },
  { href: "/perfil", label: "Perfil", icon: User },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegación principal"
      className="border-line fixed inset-x-0 bottom-0 z-[1000] border-t bg-white/95 backdrop-blur md:sticky md:top-0"
    >
      <ul className="mx-auto flex max-w-md justify-around px-2 pt-2 pb-[max(env(safe-area-inset-bottom),0.5rem)]">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold",
                  active ? "text-brand-700" : "text-ink-500",
                )}
              >
                <span
                  className={cn("grid h-7 w-12 place-items-center rounded-full", active && "bg-brand-50")}
                >
                  <Icon className="size-5" aria-hidden />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
