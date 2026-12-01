import type { AppNotification } from "@/types/api";

// funciones de las notificaciones

// a donde lleva una notificacion al tocarla
export function notificationHref(n: Pick<AppNotification, "type" | "data">): string | null {
  // si es de una recoleccion va al seguimiento
  const pickupId = n.data?.pickupId;
  if (typeof pickupId === "string") return `/recolecciones/${pickupId}`;
  // si es de puntos o cupones va a recompensas
  if (n.type === "REWARD" || n.type === "POINTS") return "/recompensas";
  // las demas no llevan a ningun lado
  return null;
}

// "hace 5 minutos", "hace 2 horas", "hace 3 dias"
export function timeAgo(iso: string, now = new Date()): string {
  // segundos de diferencia (negativo porque es en el pasado)
  const seconds = Math.round((new Date(iso).getTime() - now.getTime()) / 1000);
  const format = new Intl.RelativeTimeFormat("es-CO", { numeric: "auto" });
  const abs = Math.abs(seconds);

  if (abs < 60) return "hace un momento";
  if (abs < 3600) return format.format(Math.round(seconds / 60), "minute");
  if (abs < 86_400) return format.format(Math.round(seconds / 3600), "hour");
  return format.format(Math.round(seconds / 86_400), "day");
}
