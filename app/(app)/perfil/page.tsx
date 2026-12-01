import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, House, KeyRound, ShieldCheck, UserPen } from "lucide-react";
import { NotificationsToggle } from "@/components/profile/NotificationsToggle";
import { TransactionItem } from "@/components/profile/TransactionItem";
import { LogoutButton } from "@/components/session/LogoutButton";
import { RoleGate } from "@/components/session/RoleGate";
import { Card } from "@/components/ui/Card";
import { getMe } from "@/lib/api/auth";
import { getMyTransactions, getRewardsSummary } from "@/lib/api/pickups";
import { requireUser } from "@/lib/session";
import { formatPoints } from "@/lib/utils";
import { ROLE_LABEL } from "@/lib/validation/profile.schema";

export const metadata: Metadata = { title: "Mi perfil" };

const links = [
  { href: "/perfil/editar", label: "Editar perfil", icon: UserPen },
  { href: "/perfil/direcciones", label: "Mis direcciones", icon: House },
  { href: "/perfil/seguridad", label: "Seguridad (2FA)", icon: KeyRound },
];

const memberSince = (iso: string) =>
  new Intl.DateTimeFormat("es-CO", { year: "numeric", timeZone: "America/Bogota" }).format(new Date(iso));

/** 👤 Santiago — Figma: 12 Perfil */
export default async function ProfilePage() {
  await requireUser();

  // getMe trae el nombre actualizado (el del JWT puede estar viejo si editó su perfil).
  // Resumen e historial son del módulo de María José: si fallan, el perfil igual carga.
  const [me, summary, history] = await Promise.all([
    getMe(),
    getRewardsSummary().catch(() => null),
    getMyTransactions({ limit: 3 }).catch(() => null),
  ]);

  const stats = [
    { label: "recolecciones", value: summary?.stats.pickups },
    { label: "puntos visitados", value: summary?.stats.pointsVisited },
    { label: "cupones", value: summary?.stats.coupons },
  ];

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-3xl font-bold">Mi perfil</h1>

      <Card className="flex items-center gap-4">
        <span
          aria-hidden
          className="bg-brand-700 grid size-14 shrink-0 place-items-center rounded-full font-serif text-2xl text-white"
        >
          {me.fullName[0]}
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold">{me.fullName}</p>
          <p className="text-ink-500 truncate text-sm">
            {me.email} · miembro desde {memberSince(me.createdAt)}
          </p>
          <p className="text-brand-700 text-xs font-semibold">
            {summary ? `${summary.level.name} · ` : ""}
            {formatPoints(summary?.ecoPoints ?? me.ecoPoints)} pts ·{" "}
            {me.roles.map((r) => ROLE_LABEL[r]).join(", ")}
          </p>
        </div>
      </Card>

      <ul className="grid grid-cols-3 gap-3" aria-label="Tu actividad">
        {stats.map((s) => (
          <li key={s.label} className="border-line rounded-card border bg-white px-2 py-3 text-center">
            <p className="font-serif text-xl font-bold">{s.value ?? "—"}</p>
            <p className="text-ink-500 text-xs">{s.label}</p>
          </li>
        ))}
      </ul>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Historial</h2>
          <Link href="/perfil/historial" className="text-brand-700 text-sm font-semibold">
            Ver todo
          </Link>
        </div>
        <Card className="py-1">
          {history && history.data.length > 0 ? (
            <ul>
              {history.data.map((tx) => (
                <TransactionItem key={tx.id} tx={tx} />
              ))}
            </ul>
          ) : (
            <p className="text-ink-500 py-4 text-center text-sm">
              {history
                ? "Aún no tienes movimientos. ¡Agenda tu primera recolección!"
                : "No pudimos cargar tu historial."}
            </p>
          )}
        </Card>
      </section>

      {/* UI por rol: solo admin/operador ven sus paneles */}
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
        <NotificationsToggle />
        {links.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="border-line flex items-center gap-3 border-b py-3">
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
