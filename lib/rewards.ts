import type { Reward } from "@/types/api";

// logica de recompensas

// niveles por puntos, los mismos del backend
export const ECO_LEVELS = [
  { name: "Semilla", minPoints: 0 },
  { name: "Brote", minPoints: 300 },
  { name: "Guardián verde", minPoints: 1000 },
  { name: "Héroe del planeta", minPoints: 1500 },
] as const;

// nivel actual, el siguiente y el porcentaje de la barra
export function levelProgress(points: number) {
  // ultimo nivel al que ya llego
  const index = ECO_LEVELS.findLastIndex((l) => points >= l.minPoints);
  const current = ECO_LEVELS[Math.max(index, 0)];
  const next = ECO_LEVELS[index + 1] ?? null;

  // ya esta en el nivel mas alto
  if (!next) {
    return { name: current.name, next: null, pointsToNext: 0, percent: 100 };
  }

  // cuanto lleva dentro del nivel actual
  const levelSize = next.minPoints - current.minPoints;
  const advanced = points - current.minPoints;
  return {
    name: current.name,
    next: next.name,
    pointsToNext: next.minPoints - points,
    percent: Math.round((advanced / levelSize) * 100),
  };
}

export type RewardAvailability =
  { state: "available" } | { state: "insufficient"; missing: number } | { state: "soldout" };

// dice si se puede canjear: disponible, faltan puntos o agotado
export function rewardAvailability(
  reward: Pick<Reward, "cost" | "stock">,
  balance: number,
): RewardAvailability {
  // stock null es ilimitado
  if (reward.stock !== null && reward.stock <= 0) {
    return { state: "soldout" };
  }
  // no le alcanza el saldo
  if (balance < reward.cost) {
    return { state: "insufficient", missing: reward.cost - balance };
  }
  return { state: "available" };
}

// 120000 -> "120.000 L"
export function formatLiters(liters: number) {
  return `${new Intl.NumberFormat("es-CO").format(liters)} L`;
}

// iconos que el admin puede elegir para un cupon
export const REWARD_ICONS = ["gift", "tag", "coffee", "ticket", "sprout", "leaf", "shopping-bag"] as const;

// el api devuelve todos los cupones juntos, aqui se parten en paginas para el admin
export function paginateArray<T>(items: T[], page: number, limit: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / limit));
  // la pagina no puede ser menor a 1 ni mayor al total
  const current = Math.min(Math.max(page, 1), totalPages);
  const start = (current - 1) * limit;
  return {
    data: items.slice(start, start + limit),
    meta: { total: items.length, page: current, limit, totalPages },
  };
}
