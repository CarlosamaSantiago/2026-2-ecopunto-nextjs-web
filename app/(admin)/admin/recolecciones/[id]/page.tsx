import type { Metadata } from "next";
import { PickupDetail } from "@/components/pickups/PickupDetail";
import { getPickup } from "@/lib/api/pickups";
import { orNotFound } from "@/lib/api/not-found";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Seguimiento" };

// seguimiento de cualquier recoleccion, dentro del panel admin
export default async function Page({ params }: PageProps<"/admin/recolecciones/[id]">) {
  const user = await requireRole("admin");
  const { id } = await params;
  const pickup = await orNotFound(getPickup(id));

  return (
    <div className="max-w-2xl">
      <PickupDetail
        pickup={pickup}
        backHref="/admin/recolecciones"
        isOwner={pickup.user?.id === user.id}
        showCitizen
      />
    </div>
  );
}
