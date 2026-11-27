import { clsx, type ClassValue } from "clsx";
import type { PickupQuantity, PickupStatus, TimeSlot } from "@/types/api";

/** Une clases condicionales: cn("p-2", active && "bg-brand-700") */
export const cn = (...inputs: ClassValue[]) => clsx(inputs);

/** Evita open-redirects: solo rutas internas ("/algo"), nunca "//evil.com". */
export function safeRedirectPath(
  value: FormDataEntryValue | string | null | undefined,
  fallback = "/inicio",
) {
  const path = typeof value === "string" ? value : "";
  return path.startsWith("/") && !path.startsWith("//") ? path : fallback;
}

export const formatCOP = (value: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(
    value,
  );

export const formatPoints = (value: number) => new Intl.NumberFormat("es-CO").format(value);

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "America/Bogota",
  }).format(new Date(iso.length === 10 ? `${iso}T12:00:00` : iso));

export const formatKm = (km: number) =>
  km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1).replace(".", ",")} km`;

// ---------- Textos en español de los enums del backend ----------
export const PICKUP_STATUS_LABEL: Record<PickupStatus, string> = {
  SCHEDULED: "Agendada",
  ON_THE_WAY: "En camino",
  PICKED_UP: "Recogida",
  DELIVERED: "Entregada",
  CANCELLED: "Cancelada",
};

export const TIME_SLOT_LABEL: Record<TimeSlot, string> = {
  "08:00-10:00": "8:00 – 10:00 a. m.",
  "10:00-12:00": "10:00 – 12:00 m.",
  "14:00-16:00": "2:00 – 4:00 p. m.",
  "16:00-18:00": "4:00 – 6:00 p. m.",
};

export const QUANTITY_LABEL: Record<PickupQuantity, string> = {
  ONE_BAG: "1 bolsa",
  TWO_THREE_BAGS: "2-3 bolsas",
  MORE_THAN_THREE: "Más de 3",
};
