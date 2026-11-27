"use client";

import { useEffect } from "react";
import type { SessionUser } from "@/lib/jwt";
import { useSessionStore } from "@/store/session.store";

/** Copia el usuario que viene del servidor al store de Zustand. */
export function SessionSync({ user }: { user: SessionUser | null }) {
  const setUser = useSessionStore((s) => s.setUser);
  useEffect(() => setUser(user), [user, setUser]);
  return null;
}
