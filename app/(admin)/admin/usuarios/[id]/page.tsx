import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RoleBadges, StatusBadge } from "@/components/admin/RoleBadges";
import { UserRolesForm } from "@/components/admin/UserRolesForm";
import { UserStatusToggle } from "@/components/admin/UserStatusToggle";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { ApiError } from "@/lib/api/client";
import { getUser } from "@/lib/api/users";
import { requireRole } from "@/lib/session";
import { formatPoints } from "@/lib/utils";

export const metadata: Metadata = { title: "Detalle de usuario" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function loadUser(id: string) {
  if (!UUID.test(id)) notFound();
  try {
    return await getUser(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

/** 👤 Santiago — Asignar roles y activar/desactivar una cuenta. */
export default async function UserDetailPage({ params }: PageProps<"/admin/usuarios/[id]">) {
  const admin = await requireRole("admin");
  const { id } = await params;
  const user = await loadUser(id);
  const isSelf = admin.id === user.id;

  const joined = new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeZone: "America/Bogota" }).format(
    new Date(user.createdAt),
  );

  return (
    <>
      <PageHeader title={user.fullName} subtitle={user.email} backHref="/admin/usuarios" />

      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <Card className="flex flex-col gap-3 self-start">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-ink-500">Estado</dt>
            <dd>
              <StatusBadge isActive={user.isActive} />
            </dd>
            <dt className="text-ink-500">Roles</dt>
            <dd>
              <RoleBadges roles={user.roles} />
            </dd>
            <dt className="text-ink-500">EcoPuntos</dt>
            <dd className="font-semibold">{formatPoints(user.ecoPoints)}</dd>
            <dt className="text-ink-500">Teléfono</dt>
            <dd>{user.phone ?? "—"}</dd>
            <dt className="text-ink-500">2FA</dt>
            <dd>{user.twoFactorEnabled ? "Activa" : "No"}</dd>
            <dt className="text-ink-500">Miembro desde</dt>
            <dd>{joined}</dd>
          </dl>
          {isSelf ? (
            <p className="text-ink-500 text-xs">Esta es tu cuenta: no puedes desactivarla.</p>
          ) : (
            <UserStatusToggle userId={user.id} isActive={user.isActive} fullName={user.fullName} />
          )}
        </Card>

        <Card>
          <UserRolesForm userId={user.id} roles={user.roles} isSelf={isSelf} />
        </Card>
      </div>
    </>
  );
}
