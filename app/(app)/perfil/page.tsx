import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, House, KeyRound, ShieldCheck, UserPen } from "lucide-react";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { LogoutButton } from "@/components/session/LogoutButton";
import { RoleGate } from "@/components/session/RoleGate";
import { Card } from "@/components/ui/Card";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Mi perfil" };

const links = [
  { href: "/perfil/editar", label: "Editar perfil", icon: UserPen },
  { href: "/perfil/direcciones", label: "Mis direcciones", icon: House },
  { href: "/perfil/seguridad", label: "Seguridad (2FA)", icon: KeyRound },
];

/** 👤 Santiago — Figma: 12 Perfil */
export default async function ProfilePage() {
  const user = await requireUser();

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-3xl font-bold">Mi perfil</h1>

      <Card className="flex items-center gap-4">
        <span className="bg-brand-700 grid size-14 place-items-center rounded-full font-serif text-2xl text-white">
          {user.fullName[0]}
        </span>
        <div>
          <p className="font-semibold">{user.fullName}</p>
          <p className="text-ink-500 text-sm">{user.email}</p>
          <p className="text-brand-700 text-xs font-semibold">{user.roles.join(" · ")}</p>
        </div>
      </Card>

      <TodoScreen
        owner="Santiago"
        figma="12 Perfil"
        tasks={[
          "Contadores: recolecciones, puntos visitados, cupones (getRewardsSummary().stats)",
          "Historial con 'Ver todo' (getMyTransactions) — +50, +80, −500",
          "Toggle de notificaciones (preferencia local en Zustand persist)",
        ]}
      />

      {/* Ejemplo de UI por rol (lo revisa el profe) */}
      <RoleGate roles={["admin", "operator"]}>
        <Card className="flex flex-col gap-1 py-2">
          <RoleGate roles={["admin"]}>
            <Link href="/admin" className="flex items-center gap-3 py-3 font-semibold">
              <ShieldCheck className="text-brand-700 size-5" aria-hidden /> Panel de administración
              <ChevronRight className="text-ink-300 ml-auto size-4" aria-hidden />
            </Link>
          </RoleGate>
          <RoleGate roles={["operator", "admin"]}>
            <Link href="/operador" className="flex items-center gap-3 py-3 font-semibold">
              <ShieldCheck className="text-brand-700 size-5" aria-hidden /> Panel de operador
              <ChevronRight className="text-ink-300 ml-auto size-4" aria-hidden />
            </Link>
          </RoleGate>
        </Card>
      </RoleGate>

      <Card className="flex flex-col py-2">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="border-line flex items-center gap-3 border-b py-3 last:border-0"
          >
            <Icon className="text-ink-700 size-5" aria-hidden />
            {label}
            <ChevronRight className="text-ink-300 ml-auto size-4" aria-hidden />
          </Link>
        ))}
        <LogoutButton />
      </Card>
    </div>
  );
}
