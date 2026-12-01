"use server";

import { revalidatePath } from "next/cache";
import { markAllNotificationsAsRead, markNotificationAsRead } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import { requireUser } from "@/lib/session";

// acciones de notificaciones: marcar una o todas como leidas

// recarga la lista y la campanita del inicio
function refresh() {
  revalidatePath("/notificaciones");
  revalidatePath("/inicio");
}

// marcar una como leida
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

// marcar todas como leidas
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
