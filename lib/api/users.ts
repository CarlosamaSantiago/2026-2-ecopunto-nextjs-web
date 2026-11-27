import "server-only";
import type { Paginated, Role, User } from "@/types/api";
import { authHeaders, http } from "./client";

/** 👤 Santiago — /users (admin) */

export interface UsersQuery {
  page?: number;
  limit?: number;
  role?: Role;
  search?: string;
}

export async function getUsers(params: UsersQuery = {}) {
  const { data } = await http.get<Paginated<User>>("/users", { params, headers: await authHeaders() });
  return data;
}

export async function getUser(id: string) {
  const { data } = await http.get<User>(`/users/${id}`, { headers: await authHeaders() });
  return data;
}

export async function updateProfile(input: { fullName?: string; phone?: string }) {
  const { data } = await http.patch<User>("/users/me", input, { headers: await authHeaders() });
  return data;
}

export async function updateUserRoles(id: string, roles: Role[]) {
  const { data } = await http.patch<User>(`/users/${id}/roles`, { roles }, { headers: await authHeaders() });
  return data;
}

export async function updateUserStatus(id: string, isActive: boolean) {
  const { data } = await http.patch<User>(
    `/users/${id}/status`,
    { isActive },
    { headers: await authHeaders() },
  );
  return data;
}
