import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Gift, MapPin, Tags, Truck, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { getPickups } from "@/lib/api/pickups";
import { getCategories, getPoints } from "@/lib/api/points";
import { getUsers } from "@/lib/api/users";
import { requireRole } from "@/lib/session";
import { PICKUP_STATUS_LABEL } from "@/lib/utils";
import type { PickupStatus } from "@/types/api";

export const metadata: Metadata = { title: "Administración" };

/** Total de una lista paginada pidiendo solo 1 registro; null si ese módulo aún no responde. */
const totalOf = (promise: Promise<{ meta: { total: number } }>) =>
  promise.then((r) => r.meta.total).catch(() => null);

const STATUSES: PickupStatus[] = ["SCHEDULED", "ON_THE_WAY", "PICKED_UP", "DELIVERED", "CANCELLED"];

/** 👤 Santiago — Resumen del panel admin */
export default async function AdminHomePage() {
  const user = await requireRole("admin");

  const [users, operators, admins, points, verifiedPoints, categories, ...pickupsByStatus] =
    await Promise.all([
      totalOf(getUsers({ limit: 1 })),
      totalOf(getUsers({ limit: 1, role: "operator" })),
      totalOf(getUsers({ limit: 1, role: "admin" })),
      totalOf(getPoints({ limit: 1 })),
      totalOf(getPoints({ limit: 1, verified: true })),
      getCategories()
        .then((c) => c.length)
        .catch(() => null),
      ...STATUSES.map((status) => totalOf(getPickups({ limit: 1, status }))),
    ]);

  const cards = [
    {
      href: "/admin/usuarios",
      icon: Users,
      title: "Usuarios",
      value: users,
      detail: `${operators ?? "—"} operadores · ${admins ?? "—"} administradores`,
    },
    {
      href: "/admin/puntos",
      icon: MapPin,
      title: "Puntos de recolección",
      value: points,
      detail: `${verifiedPoints ?? "—"} con sello verificado`,
    },
    {
      href: "/admin/categorias",
      icon: Tags,
      title: "Categorías",
      value: categories,
      detail: "tipos de residuo activos",
    },
    {
      href: "/admin/recompensas",
      icon: Gift,
      title: "Recompensas",
      value: null,
      detail: "catálogo de cupones",
    },
  ];

  return (
    <>
      <PageHeader
        title={`Hola, ${user.fullName.split(" ")[0]}`}
        subtitle="Panel de administración de EcoPunto"
      />

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ href, icon: Icon, title, value, detail }) => (
          <li key={href}>
            <Link href={href} className="group block h-full">
              <Card className="group-hover:border-brand-300 flex h-full flex-col gap-2 transition-colors">
                <span className="bg-brand-50 text-brand-700 grid size-10 place-items-center rounded-xl">
                  <Icon className="size-5" aria-hidden />
                </span>
                <p className="text-ink-500 text-sm font-semibold">{title}</p>
                {value !== null && <p className="font-serif text-3xl font-bold">{value}</p>}
                <p className="text-ink-500 mt-auto flex items-center gap-1 text-xs">
                  {detail} <ArrowRight className="size-3" aria-hidden />
                </p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>

      <Card className="mt-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Truck className="text-brand-700 size-5" aria-hidden /> Recolecciones por estado
          </h2>
          <Link href="/admin/recolecciones" className="text-brand-700 text-sm font-semibold">
            Ver todas
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {STATUSES.map((status, i) => (
            <li key={status} className="bg-cream rounded-xl px-3 py-3 text-center">
              <p className="font-serif text-2xl font-bold">{pickupsByStatus[i] ?? "—"}</p>
              <p className="text-ink-500 text-xs">{PICKUP_STATUS_LABEL[status]}</p>
            </li>
          ))}
        </ul>
      </Card>

      <p className="text-ink-500 mt-4 text-xs">“—” = ese módulo del API todavía no responde.</p>
    </>
  );
}
