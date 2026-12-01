import type { PickupItem, PickupQuantity, PickupStatus, TimeSlot, WasteCategory } from "@/types/api";

// reglas de las recolecciones, las mismas del backend

// zona horaria de cali, para saber que dia es hoy
export const PICKUP_TIME_ZONE = "America/Bogota";

// se puede agendar de hoy hasta 14 dias despues
export const MAX_DAYS_AHEAD = 14;

// tarifa fija de la recoleccion
export const PICKUP_FEE_COP = 10_000;

export const TIME_SLOTS: TimeSlot[] = ["08:00-10:00", "10:00-12:00", "14:00-16:00", "16:00-18:00"];

export const QUANTITIES: PickupQuantity[] = ["ONE_BAG", "TWO_THREE_BAGS", "MORE_THAN_THREE"];

// los 4 pasos normales, cancelada va aparte
export const PICKUP_STEPS: Exclude<PickupStatus, "CANCELLED">[] = [
  "SCHEDULED",
  "ON_THE_WAY",
  "PICKED_UP",
  "DELIVERED",
];

// a que estados se puede pasar desde cada estado
export const PICKUP_TRANSITIONS: Record<PickupStatus, PickupStatus[]> = {
  SCHEDULED: ["ON_THE_WAY", "CANCELLED"],
  ON_THE_WAY: ["PICKED_UP", "CANCELLED"],
  PICKED_UP: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

// true si se puede pasar de un estado a otro
export function canTransition(from: PickupStatus, to: PickupStatus) {
  return PICKUP_TRANSITIONS[from].includes(to);
}

// el siguiente paso hacia adelante (boton del operador), null si ya termino
export function nextStatus(status: PickupStatus): PickupStatus | null {
  const next = PICKUP_TRANSITIONS[status].find((s) => s !== "CANCELLED");
  return next ?? null;
}

// solo se cancela si esta agendada o en camino
export function isCancellable(status: PickupStatus) {
  return canTransition(status, "CANCELLED");
}

// entregada o cancelada ya no cambian
export function isFinished(status: PickupStatus) {
  return PICKUP_TRANSITIONS[status].length === 0;
}

// fecha de hoy en cali como "2026-12-01"
export function todayInCali(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: PICKUP_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

// suma dias a una fecha "2026-12-01"
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// true si la fecha esta entre hoy y hoy + 14
export function isSchedulableDate(date: string, now = new Date()): boolean {
  const today = todayInCali(now);
  const last = addDays(today, MAX_DAYS_AHEAD);
  // las fechas "aaaa-mm-dd" se pueden comparar como texto
  return date >= today && date <= last;
}

// lista de dias que se muestran en el paso 2
export function schedulableDays(now = new Date()): string[] {
  const today = todayInCali(now);
  const days: string[] = [];
  for (let i = 0; i <= MAX_DAYS_AHEAD; i++) {
    days.push(addDays(today, i));
  }
  return days;
}

// partes del chip del dia: "mar", "1", "dic"
export function dayChipParts(date: string) {
  const d = new Date(`${date}T12:00:00Z`);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("es-CO", { ...options, timeZone: "UTC" }).format(d).replace(".", "");
  return {
    weekday: format({ weekday: "short" }),
    day: format({ day: "numeric" }),
    month: format({ month: "short" }),
  };
}

// ecopuntos que va a dar la recoleccion segun las categorias elegidas
export function estimatePoints(
  categoryIds: string[],
  categories: Pick<WasteCategory, "id" | "pointsReward">[],
) {
  let total = 0;
  for (const id of categoryIds) {
    const category = categories.find((c) => c.id === id);
    total += category?.pointsReward ?? 0;
  }
  return total;
}

// lo mismo pero con una recoleccion ya creada
export function pickupPoints(items: PickupItem[]) {
  let total = 0;
  for (const item of items) {
    total += item.category.pointsReward;
  }
  return total;
}

export const PICKUP_STATUSES: PickupStatus[] = [...PICKUP_STEPS, "CANCELLED"];

// lee ?status= de la url, si no es un estado valido devuelve undefined (todas)
export function parseStatus(value: string | string[] | undefined): PickupStatus | undefined {
  const text = Array.isArray(value) ? value[0] : value;
  return PICKUP_STATUSES.find((s) => s === text);
}

// texto debajo de cada paso de la linea de tiempo
export const STEP_DESCRIPTION: Record<PickupStatus, string> = {
  SCHEDULED: "Recibimos tu solicitud",
  ON_THE_WAY: "El reciclador va hacia tu casa",
  PICKED_UP: "Recogimos tus residuos",
  DELIVERED: "Los entregamos a un operador autorizado",
  CANCELLED: "La recolección fue cancelada",
};

// "29 de nov, 3:45 p. m." en hora de cali
export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat("es-CO", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: PICKUP_TIME_ZONE,
  }).format(new Date(iso));
}
