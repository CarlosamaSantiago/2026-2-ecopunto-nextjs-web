"use server";

import { revalidatePath } from "next/cache";
import { markAllNotificationsAsRead, markNotificationAsRead } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import { requireUser } from "@/lib/session";

/** 👤 María José — marcar como leída (una o todas). Refresca la lista y el punto de la campana. */

function refresh() {
  revalidatePath("/notificaciones");
  revalidatePath("/inicio");
}

export async function markNotificationReadAction(id: string): Promise<FormState> {
  await requireUser();
  try {
    await markNotificationAsRead(id);
  } catch (error) {
    return { message: toUserMessage(error) };
  }
  refresh();
  return { ok: true };
}

export async function markAllNotificationsReadAction(): Promise<FormState> {
  await requireUser();
  try {
    await markAllNotificationsAsRead();
  } catch (error) {
    return { message: toUserMessage(error) };
  }
  refresh();
  return { ok: true, message: "Todas las notificaciones quedaron leídas" };
}
