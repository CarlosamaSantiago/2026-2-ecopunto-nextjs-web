import type { OpeningHour } from "@/types/api";

/**
 * 👤 Joshua — utilidades puras de puntos (sirven en servidor y cliente).
 * Los horarios están en hora de Cali, igual que en el backend.
 */

export const CALI_CENTER = { lat: 3.4516, lng: -76.532 };
export const POINTS_TIME_ZONE = "America/Bogota";

export const DAY_NAMES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Día (0 = domingo) y minutos desde medianoche en hora de Cali. */
export function localDayAndMinutes(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: POINTS_TIME_ZONE,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return { day: WEEKDAYS.indexOf(get("weekday")), minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

/** "07:00" → "7:00 a. m." · "21:00" → "9:00 p. m." */
export function formatHour(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h < 12 ? "a. m." : "p. m.";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export interface OpenStatus {
  isOpen: boolean;
  /** Texto corto para tarjetas: "Abierto · cierra 6:00 p. m." / "Cerrado · abre lunes 7:00 a. m." */
  label: string;
}

/** Igual que isOpenAt del backend (incluye horarios que pasan la medianoche). */
export function getOpenStatus(hours: OpeningHour[], date = new Date()): OpenStatus {
  const { day, minutes } = localDayAndMinutes(date);
  const yesterday = (day + 6) % 7;

  for (const h of hours) {
    const opens = toMinutes(h.opens);
    const closes = toMinutes(h.closes);
    const open =
      opens < closes
        ? h.day === day && minutes >= opens && minutes < closes
        : (h.day === day && minutes >= opens) || (h.day === yesterday && minutes < closes);
    if (open) return { isOpen: true, label: `Abierto · cierra ${formatHour(h.closes)}` };
  }

  // Próxima apertura (hoy más tarde o en los próximos 7 días)
  for (let offset = 0; offset < 7; offset++) {
    const d = (day + offset) % 7;
    const next = hours
      .filter((h) => h.day === d && (offset > 0 || toMinutes(h.opens) > minutes))
      .sort((a, b) => toMinutes(a.opens) - toMinutes(b.opens))[0];
    if (next) {
      const when = offset === 0 ? "hoy" : offset === 1 ? "mañana" : DAY_NAMES[d].toLowerCase();
      return { isOpen: false, label: `Cerrado · abre ${when} ${formatHour(next.opens)}` };
    }
  }
  return { isOpen: false, label: "Sin horario publicado" };
}

/** Horario agrupado por día, de lunes a domingo, para el detalle. */
export function weeklySchedule(hours: OpeningHour[]) {
  return [1, 2, 3, 4, 5, 6, 0].map((day) => {
    const slots = hours
      .filter((h) => h.day === day)
      .sort((a, b) => toMinutes(a.opens) - toMinutes(b.opens))
      .map((h) => `${formatHour(h.opens)} – ${formatHour(h.closes)}`);
    return { day, name: DAY_NAMES[day], text: slots.length ? slots.join(", ") : "Cerrado" };
  });
}

/** Distancia en km (Haversine), igual que en el backend. */
export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Minutos aproximados a pie (≈ 4,5 km/h) y en carro por ciudad (≈ 25 km/h). */
export function travelMinutes(km: number) {
  return {
    walking: Math.max(1, Math.round((km / 4.5) * 60)),
    driving: Math.max(1, Math.round((km / 25) * 60)),
  };
}

export function googleMapsDirectionsUrl(
  destination: { lat: number; lng: number },
  origin?: { lat: number; lng: number } | null,
  mode: "walking" | "driving" = "driving",
) {
  const params = new URLSearchParams({
    api: "1",
    destination: `${destination.lat},${destination.lng}`,
    travelmode: mode,
  });
  if (origin) params.set("origin", `${origin.lat},${origin.lng}`);
  return `https://www.google.com/maps/dir/?${params}`;
}

export function wazeUrl(destination: { lat: number; lng: number }) {
  return `https://waze.com/ul?ll=${destination.lat},${destination.lng}&navigate=yes`;
}

/** ?page=abc / ?page=-1 → 1. Los searchParams pueden venir como arreglo. */
export function parsePage(value: string | string[] | undefined) {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(n) && n > 0 ? n : 1;
}

/** Primer valor de un searchParam como string (o undefined). */
export const firstParam = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim() || undefined;
