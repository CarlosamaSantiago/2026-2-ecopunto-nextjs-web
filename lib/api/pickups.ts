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

/**
 * 👤 María José — /pickups, /rewards, /notifications
 * Las rutas sin datos mandan body {} (no null): el parser JSON del backend rechaza "null" con 400.
 */

// ---------- Recolecciones ----------
export interface CreatePickupInput {
  items: { categoryId: string; quantity: PickupQuantity }[];
  scheduledDate: string;
  timeSlot: TimeSlot;
  addressId: string;
  notes?: string;
}

export async function createPickup(input: CreatePickupInput) {
  const { data } = await http.post<Pickup>("/pickups", input, { headers: await authHeaders() });
  return data;
}

export async function getPickups(params: { page?: number; limit?: number; status?: PickupStatus } = {}) {
  const { data } = await http.get<Paginated<Pickup>>("/pickups", { params, headers: await authHeaders() });
  return data;
}

export async function getPickup(id: string) {
  const { data } = await http.get<Pickup>(`/pickups/${id}`, { headers: await authHeaders() });
  return data;
}

export async function reschedulePickup(
  id: string,
  input: { scheduledDate?: string; timeSlot?: TimeSlot; notes?: string },
) {
  const { data } = await http.patch<Pickup>(`/pickups/${id}`, input, { headers: await authHeaders() });
  return data;
}

export async function cancelPickup(id: string) {
  const { data } = await http.patch<Pickup>(`/pickups/${id}/cancel`, {}, { headers: await authHeaders() });
  return data;
}

export async function updatePickupStatus(id: string, status: PickupStatus, note?: string) {
  const { data } = await http.patch<Pickup>(
    `/pickups/${id}/status`,
    { status, note },
    { headers: await authHeaders() },
  );
  return data;
}

export async function assignPickupOperator(id: string, operatorId: string) {
  const { data } = await http.patch<Pickup>(
    `/pickups/${id}/assign`,
    { operatorId },
    { headers: await authHeaders() },
  );
  return data;
}

// ---------- Recompensas ----------
export async function getRewards() {
  const { data } = await http.get<Reward[]>("/rewards");
  return data;
}

export async function getRewardsSummary() {
  const { data } = await http.get<RewardsSummary>("/rewards/me", { headers: await authHeaders() });
  return data;
}

export async function getMyTransactions(params: { page?: number; limit?: number } = {}) {
  const { data } = await http.get<Paginated<EcoPointTransaction>>("/rewards/me/transactions", {
    params,
    headers: await authHeaders(),
  });
  return data;
}

export async function getMyRedemptions() {
  const { data } = await http.get<Redemption[]>("/rewards/me/redemptions", { headers: await authHeaders() });
  return data;
}

export async function redeemReward(id: string) {
  const { data } = await http.post<Redemption>(
    `/rewards/${id}/redeem`,
    {},
    {
      headers: await authHeaders(),
    },
  );
  return data;
}

export type RewardInput = Pick<Reward, "title" | "cost"> &
  Partial<Pick<Reward, "description" | "partner" | "icon" | "stock" | "isActive">>;

export async function createReward(input: RewardInput) {
  const { data } = await http.post<Reward>("/rewards", input, { headers: await authHeaders() });
  return data;
}

export async function updateReward(id: string, input: Partial<RewardInput>) {
  const { data } = await http.patch<Reward>(`/rewards/${id}`, input, { headers: await authHeaders() });
  return data;
}

export async function deleteReward(id: string) {
  await http.delete(`/rewards/${id}`, { headers: await authHeaders() });
}

// ---------- Notificaciones ----------
export async function getNotifications(params: { page?: number; limit?: number } = {}) {
  const { data } = await http.get<Paginated<AppNotification>>("/notifications", {
    params,
    headers: await authHeaders(),
  });
  return data;
}

export async function getUnreadCount() {
  const { data } = await http.get<{ unread: number }>("/notifications/unread-count", {
    headers: await authHeaders(),
  });
  return data.unread;
}

export async function markNotificationAsRead(id: string) {
  await http.patch(`/notifications/${id}/read`, {}, { headers: await authHeaders() });
}

export async function markAllNotificationsAsRead() {
  await http.patch("/notifications/read-all", {}, { headers: await authHeaders() });
}
