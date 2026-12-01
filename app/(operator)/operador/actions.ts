"use server";

import { revalidatePath } from "next/cache";
import { updatePickupStatus } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import { canTransition, PICKUP_STATUSES } from "@/lib/pickups";
import { requireRole } from "@/lib/session";
import { formatPoints, PICKUP_STATUS_LABEL } from "@/lib/utils";
import type { PickupStatus } from "@/types/api";

// el operador pasa la recoleccion al siguiente estado
// el backend tambien valida y al llegar a entregada le da los puntos al ciudadano
export async function changePickupStatusAction(
  id: string,
  from: PickupStatus,
  to: PickupStatus,
): Promise<FormState> {
  await requireRole("operator", "admin");

  // revisa antes que el cambio sea valido
  if (!PICKUP_STATUSES.includes(to) || !canTransition(from, to)) {
    return { message: `No se puede pasar de ${PICKUP_STATUS_LABEL[from]} a ${PICKUP_STATUS_LABEL[to]}` };
  }

  try {
    const pickup = await updatePickupStatus(id, to);

    // refresca las pantallas donde aparece
    revalidatePath("/operador");
    revalidatePath("/admin/recolecciones");
    revalidatePath(`/recolecciones/${id}`);
    revalidatePath(`/operador/recolecciones/${id}`);
    revalidatePath(`/admin/recolecciones/${id}`);

    // al entregar dice cuantos puntos gano el ciudadano
    if (to === "DELIVERED") {
      return {
        ok: true,
        message: `Entregada: +${formatPoints(pickup.pointsAwarded)} EcoPuntos para el ciudadano`,
      };
    }
    return { ok: true, message: `Recolección: ${PICKUP_STATUS_LABEL[to]}` };
  } catch (error) {
    return { message: toUserMessage(error) };
  }
}
