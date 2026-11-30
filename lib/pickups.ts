import type { PickupItem, PickupQuantity, PickupStatus, TimeSlot, WasteCategory } from "@/types/api";

/**
 * 👤 María José — utilidades puras de recolecciones (sirven en servidor, cliente y tests).
 * Mismas reglas que PickupsService del backend: así el front avisa antes de llamar al API.
 */

/** Cali: "hoy" se calcula en esta zona horaria, no en la del servidor (UTC en Vercel). */
export const PICKUP_TIME_ZONE = "America/Bogota";

/** Se puede agendar desde hoy hasta hoy + 14 días (igual que el backend). */
export const MAX_DAYS_AHEAD = 14;

/** Tarifa fija de la recolección a domicilio (pitch: $10.000). */
export const PICKUP_FEE_COP = 10_000;

export const TIME_SLOTS: TimeSlot[] = ["08:00-10:00", "10:00-12:00", "14:00-16:00", "16:00-18:00"];

export const QUANTITIES: PickupQuantity[] = ["ONE_BAG", "TWO_THREE_BAGS", "MORE_THAN_THREE"];

/** Los 4 pasos del seguimiento (Figma 14 Seguimiento 1–4). CANCELLED va aparte. */
export const PICKUP_STEPS: Exclude<PickupStatus, "CANCELLED">[] = [
  "SCHEDULED",
  "ON_THE_WAY",
  "PICKED_UP",
  "DELIVERED",
];

/** Copia de PICKUP_TRANSITIONS del backend (pickups/enums/pickup.enums.ts). */
export const PICKUP_TRANSITIONS: Record<PickupStatus, PickupStatus[]> = {
  SCHEDULED: ["ON_THE_WAY", "CANCELLED"],
  ON_THE_WAY: ["PICKED_UP", "CANCELLED"],
  PICKED_UP: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export const canTransition = (from: PickupStatus, to: PickupStatus) => PICKUP_TRANSITIONS[from].includes(to);

/** Siguiente estado "hacia adelante" (el botón del operador). null si ya terminó. */
export function nextStatus(status: PickupStatus): PickupStatus | null {
  return PICKUP_TRANSITIONS[status].find((s) => s !== "CANCELLED") ?? null;
}

export const isCancellable = (status: PickupStatus) => canTransition(status, "CANCELLED");

export const isFinished = (status: PickupStatus) => PICKUP_TRANSITIONS[status].length === 0;

// ---------- Fechas (YYYY-MM-DD, siempre en hora de Cali) ----------

/** Fecha de hoy en Cali como YYYY-MM-DD. */
export function todayInCali(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: PICKUP_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Suma días a una fecha YYYY-MM-DD (cruza meses y años). */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** ¿La fecha está entre hoy y hoy + 14 días? Comparar strings ISO funciona porque están ordenados. */
export function isSchedulableDate(date: string, now = new Date()): boolean {
  const today = todayInCali(now);
  return date >= today && date <= addDays(today, MAX_DAYS_AHEAD);
}

/** Días que se pueden elegir en el paso 2: hoy, mañana... hasta 14 días. */
export function schedulableDays(now = new Date()): string[] {
  const today = todayInCali(now);
  return Array.from({ length: MAX_DAYS_AHEAD + 1 }, (_, i) => addDays(today, i));
}

/** "2026-12-01" → { weekday: "mar", day: "1", month: "dic" } para los chips del calendario. */
export function dayChipParts(date: string) {
  const d = new Date(`${date}T12:00:00Z`);
  const fmt = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("es-CO", { ...o, timeZone: "UTC" }).format(d).replace(".", "");
  return { weekday: fmt({ weekday: "short" }), day: fmt({ day: "numeric" }), month: fmt({ month: "short" }) };
}

// ---------- EcoPuntos ----------

/** EcoPuntos que dará la recolección: suma del pointsReward de cada categoría elegida. */
export function estimatePoints(
  categoryIds: string[],
  categories: Pick<WasteCategory, "id" | "pointsReward">[],
) {
  return categoryIds.reduce((sum, id) => sum + (categories.find((c) => c.id === id)?.pointsReward ?? 0), 0);
}

/** Lo mismo pero desde los items de una recolección ya creada. */
export const pickupPoints = (items: PickupItem[]) =>
  items.reduce((sum, item) => sum + item.category.pointsReward, 0);

// ---------- Seguimiento ----------

export const PICKUP_STATUSES: PickupStatus[] = [...PICKUP_STEPS, "CANCELLED"];

/** Lee ?status= de la URL: solo acepta estados reales (si no, undefined = todas). */
export function parseStatus(value: string | string[] | undefined): PickupStatus | undefined {
  const v = Array.isArray(value) ? value[0] : value;
  return PICKUP_STATUSES.find((s) => s === v);
}

/** Texto de cada paso de la línea de tiempo (Figma 14 Seguimiento 1–4). */
export const STEP_DESCRIPTION: Record<PickupStatus, string> = {
  SCHEDULED: "Recibimos tu solicitud",
  ON_THE_WAY: "El reciclador va hacia tu casa",
  PICKED_UP: "Recogimos tus residuos",
  DELIVERED: "Los entregamos a un operador autorizado",
  CANCELLED: "La recolección fue cancelada",
};

/** "29 de nov, 3:45 p. m." en hora de Cali (para el historial). */
export const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat("es-CO", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: PICKUP_TIME_ZONE,
  }).format(new Date(iso));
