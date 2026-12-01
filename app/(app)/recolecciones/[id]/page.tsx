import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PickupDetail } from "@/components/pickups/PickupDetail";
import { getPickup } from "@/lib/api/pickups";
import { orNotFound } from "@/lib/api/not-found";
import { hasRole } from "@/lib/jwt";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Seguimiento" };

// seguimiento de una recoleccion del ciudadano
export default async function Page({ params, searchParams }: PageProps<"/recolecciones/[id]">) {
  const user = await requireUser();

  // id de la url y ?agendada=1 si viene de confirmar
  const { id } = await params;
  const { agendada } = await searchParams;

  // admin y operador la ven dentro de su panel (ej. si llegan desde una notificacion)
  if (!hasRole(user, "citizen")) {
    redirect(hasRole(user, "admin") ? `/admin/recolecciones/${id}` : `/operador/recolecciones/${id}`);
  }

  // pide la recoleccion, si no existe o no es mia muestra la pagina 404
  const pickup = await orNotFound(getPickup(id));

  return (
    <PickupDetail
      pickup={pickup}
      backHref="/recolecciones"
      isOwner={pickup.user?.id === user.id}
      justScheduled={Boolean(agendada)}
    />
  );
}
