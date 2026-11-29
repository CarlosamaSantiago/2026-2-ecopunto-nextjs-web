import type { Reward } from "@/types/api";

/**
 * 👤 María José — lógica pura de recompensas (servidor, cliente y tests).
 * Los niveles son la copia de ECO_LEVELS del backend (rewards/enums/rewards.enums.ts).
 */
export const ECO_LEVELS = [
  { name: "Semilla", minPoints: 0 },
  { name: "Brote", minPoints: 300 },
  { name: "Guardián verde", minPoints: 1000 },
  { name: "Héroe del planeta", minPoints: 1500 },
] as const;

/** Nivel actual y % de avance hacia el siguiente (para la barra del header verde). */
export function levelProgress(points: number) {
  const index = ECO_LEVELS.findLastIndex((l) => points >= l.minPoints);
  const current = ECO_LEVELS[Math.max(index, 0)];
  const next = ECO_LEVELS[index + 1] ?? null;
  if (!next) return { name: current.name, next: null, pointsToNext: 0, percent: 100 };
  const span = next.minPoints - current.minPoints;
  return {
    name: current.name,
    next: next.name,
    pointsToNext: next.minPoints - points,
    percent: Math.round(((points - current.minPoints) / span) * 100),
  };
}

export type RewardAvailability =
  { state: "available" } | { state: "insufficient"; missing: number } | { state: "soldout" };

/** ¿Se puede canjear con este saldo? Mismas reglas que RewardsService.redeem del backend. */
export function rewardAvailability(
  reward: Pick<Reward, "cost" | "stock">,
  balance: number,
): RewardAvailability {
  if (reward.stock !== null && reward.stock <= 0) return { state: "soldout" };
  if (balance < reward.cost) return { state: "insufficient", missing: reward.cost - balance };
  return { state: "available" };
}

/** 120000 → "120.000 L" */
export const formatLiters = (liters: number) => `${new Intl.NumberFormat("es-CO").format(liters)} L`;

/** Íconos que el admin puede elegir para un cupón (los traduce <RewardIcon>). */
export const REWARD_ICONS = ["gift", "tag", "coffee", "ticket", "sprout", "leaf", "shopping-bag"] as const;

/**
 * GET /rewards devuelve un arreglo (no paginado). Para el panel admin lo paginamos aquí
 * con la misma forma Paginated<T> que usa el resto de la app y <Pagination>.
 */
export function paginateArray<T>(items: T[], page: number, limit: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / limit));
  const current = Math.min(Math.max(page, 1), totalPages);
  return {
    data: items.slice((current - 1) * limit, current * limit),
    meta: { total: items.length, page: current, limit, totalPages },
  };
}
