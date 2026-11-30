"use server";

import { revalidatePath } from "next/cache";
import { updatePickupStatus } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import { canTransition, PICKUP_STATUSES } from "@/lib/pickups";
import { requireRole } from "@/lib/session";
import { formatPoints, PICKUP_STATUS_LABEL } from "@/lib/utils";
import type { PickupStatus } from "@/types/api";

/**
 * 👤 María José — el operador avanza la máquina de estados (PATCH /pickups/:id/status).
 * El backend vuelve a validar todo: que sea el operador asignado (403) y que el salto
 * esté en PICKUP_TRANSITIONS (400). Al llegar a DELIVERED da los EcoPuntos al ciudadano.
 */
export async function changePickupStatusAction(
  id: string,
  from: PickupStatus,
  to: PickupStatus,
): Promise<FormState> {
  await requireRole("operator", "admin");
  if (!PICKUP_STATUSES.includes(to) || !canTransition(from, to)) {
    return { message: `No se puede pasar de ${PICKUP_STATUS_LABEL[from]} a ${PICKUP_STATUS_LABEL[to]}` };
  }

  try {
    const pickup = await updatePickupStatus(id, to);
    revalidatePath("/operador");
    revalidatePath("/admin/recolecciones");
    revalidatePath(`/recolecciones/${id}`);
    return {
      ok: true,
      message:
        to === "DELIVERED"
          ? `Entregada: +${formatPoints(pickup.pointsAwarded)} EcoPuntos para el ciudadano`
          : `Recolección: ${PICKUP_STATUS_LABEL[to]}`,
    };
  } catch (error) {
    return { message: toUserMessage(error) };
  }
}
