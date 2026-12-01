import type { Metadata } from "next";
import { PickupDetail } from "@/components/pickups/PickupDetail";
import { getPickup } from "@/lib/api/pickups";
import { orNotFound } from "@/lib/api/not-found";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Seguimiento" };

// seguimiento de una recoleccion asignada, dentro del panel del operador
export default async function Page({ params }: PageProps<"/operador/recolecciones/[id]">) {
  const user = await requireRole("operator", "admin");
  const { id } = await params;
  const pickup = await orNotFound(getPickup(id));

  return (
    <div className="max-w-2xl">
      <PickupDetail pickup={pickup} backHref="/operador" isOwner={pickup.user?.id === user.id} showCitizen />
    </div>
  );
}
