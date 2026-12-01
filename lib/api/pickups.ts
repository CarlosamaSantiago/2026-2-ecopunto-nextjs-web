import "server-only";
import type {
  AppNotification,
  EcoPointTransaction,
  Paginated,
  Pickup,
  PickupQuantity,
  PickupStatus,
  Redemption,
  Reward,
  RewardsSummary,
  TimeSlot,
} from "@/types/api";
import { authHeaders, http } from "./client";

// llamadas al api de recolecciones, recompensas y notificaciones
// cuando no hay datos se manda {} y no null, porque el backend rechaza null

// ---------- recolecciones ----------

export interface CreatePickupInput {
  items: { categoryId: string; quantity: PickupQuantity }[];
  scheduledDate: string;
  timeSlot: TimeSlot;
  addressId: string;
  notes?: string;
}

// agendar
export async function createPickup(input: CreatePickupInput) {
  const { data } = await http.post<Pickup>("/pickups", input, { headers: await authHeaders() });
  return data;
}

// lista paginada (el backend devuelve solo las que el rol puede ver)
export async function getPickups(params: { page?: number; limit?: number; status?: PickupStatus } = {}) {
  const { data } = await http.get<Paginated<Pickup>>("/pickups", { params, headers: await authHeaders() });
  return data;
}

// una recoleccion por id
export async function getPickup(id: string) {
  const { data } = await http.get<Pickup>(`/pickups/${id}`, { headers: await authHeaders() });
  return data;
}

// reagendar
export async function reschedulePickup(
  id: string,
  input: { scheduledDate?: string; timeSlot?: TimeSlot; notes?: string },
) {
  const { data } = await http.patch<Pickup>(`/pickups/${id}`, input, { headers: await authHeaders() });
  return data;
}

// cancelar
export async function cancelPickup(id: string) {
  const { data } = await http.patch<Pickup>(`/pickups/${id}/cancel`, {}, { headers: await authHeaders() });
  return data;
}

// operador: pasar al siguiente estado
export async function updatePickupStatus(id: string, status: PickupStatus, note?: string) {
  const body = { status, note };
  const { data } = await http.patch<Pickup>(`/pickups/${id}/status`, body, { headers: await authHeaders() });
  return data;
}

// admin: asignar operador
export async function assignPickupOperator(id: string, operatorId: string) {
  const body = { operatorId };
  const { data } = await http.patch<Pickup>(`/pickups/${id}/assign`, body, { headers: await authHeaders() });
  return data;
}

// ---------- recompensas ----------

// catalogo de cupones (publico)
export async function getRewards() {
  const { data } = await http.get<Reward[]>("/rewards");
  return data;
}

// saldo, nivel, impacto y contadores
export async function getRewardsSummary() {
  const { data } = await http.get<RewardsSummary>("/rewards/me", { headers: await authHeaders() });
  return data;
}

// historial de ecopuntos paginado
export async function getMyTransactions(params: { page?: number; limit?: number } = {}) {
  const { data } = await http.get<Paginated<EcoPointTransaction>>("/rewards/me/transactions", {
    params,
    headers: await authHeaders(),
  });
  return data;
}

// cupones que ya canjee
export async function getMyRedemptions() {
  const { data } = await http.get<Redemption[]>("/rewards/me/redemptions", { headers: await authHeaders() });
  return data;
}

// canjear un cupon
export async function redeemReward(id: string) {
  const { data } = await http.post<Redemption>(`/rewards/${id}/redeem`, {}, { headers: await authHeaders() });
  return data;
}

// datos de un cupon para crear o editar
export type RewardInput = Pick<Reward, "title" | "cost"> &
  Partial<Pick<Reward, "description" | "partner" | "icon" | "stock" | "isActive">>;

// admin: crear cupon
export async function createReward(input: RewardInput) {
  const { data } = await http.post<Reward>("/rewards", input, { headers: await authHeaders() });
  return data;
}

// admin: editar cupon
export async function updateReward(id: string, input: Partial<RewardInput>) {
  const { data } = await http.patch<Reward>(`/rewards/${id}`, input, { headers: await authHeaders() });
  return data;
}

// admin: eliminar cupon
export async function deleteReward(id: string) {
  await http.delete(`/rewards/${id}`, { headers: await authHeaders() });
}

// ---------- notificaciones ----------

// lista paginada
export async function getNotifications(params: { page?: number; limit?: number } = {}) {
  const { data } = await http.get<Paginated<AppNotification>>("/notifications", {
    params,
    headers: await authHeaders(),
  });
  return data;
}

// cuantas hay sin leer (para la campanita)
export async function getUnreadCount() {
  const { data } = await http.get<{ unread: number }>("/notifications/unread-count", {
    headers: await authHeaders(),
  });
  return data.unread;
}

// marcar una como leida
export async function markNotificationAsRead(id: string) {
  await http.patch(`/notifications/${id}/read`, {}, { headers: await authHeaders() });
}

// marcar todas como leidas
export async function markAllNotificationsAsRead() {
  await http.patch("/notifications/read-all", {}, { headers: await authHeaders() });
}
