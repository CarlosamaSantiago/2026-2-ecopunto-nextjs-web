import "server-only";
import type { AuthResponse, User } from "@/types/api";
import { authHeaders, http } from "./client";

/** 👤 Santiago — /auth */

export async function login(email: string, password: string) {
  const { data } = await http.post<AuthResponse>("/auth/login", { email, password });
  return data;
}

export async function register(input: { fullName: string; email: string; password: string; phone?: string }) {
  const { data } = await http.post<AuthResponse>("/auth/register", input);
  return data;
}

export async function getMe() {
  const { data } = await http.get<User>("/auth/me", { headers: await authHeaders() });
  return data;
}

export async function logout() {
  await http.post("/auth/logout", null, { headers: await authHeaders() });
}
