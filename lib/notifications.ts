import type { AppNotification } from "@/types/api";

/** 👤 María José — utilidades puras de notificaciones (la campanita). */

/** A dónde lleva una notificación al tocarla (usa data.pickupId que manda el backend). */
export function notificationHref(n: Pick<AppNotification, "type" | "data">): string | null {
  const pickupId = typeof n.data?.pickupId === "string" ? n.data.pickupId : null;
  if (pickupId) return `/recolecciones/${pickupId}`;
  if (n.type === "REWARD" || n.type === "POINTS") return "/recompensas";
  return null;
}

/** "hace 5 min", "hace 2 h", "hace 3 días"... */
export function timeAgo(iso: string, now = new Date()): string {
  const seconds = Math.round((new Date(iso).getTime() - now.getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("es-CO", { numeric: "auto" });
  const abs = Math.abs(seconds);
  if (abs < 60) return "hace un momento";
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), "minute");
  if (abs < 86_400) return rtf.format(Math.round(seconds / 3600), "hour");
  return rtf.format(Math.round(seconds / 86_400), "day");
}
