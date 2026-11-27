import { create } from "zustand";
import type { SessionUser } from "@/lib/jwt";
import type { Role } from "@/types/api";

/**
 * Estado de autenticación/autorización CENTRALIZADO (lo pide el taller).
 * Se llena desde el servidor con <SessionLoader /> (lee la cookie httpOnly)
 * y lo consumen los componentes cliente: navbar, <RoleGate>, perfil...
 */
interface SessionState {
  user: SessionUser | null;
  setUser: (user: SessionUser | null) => void;
  hasRole: (...roles: Role[]) => boolean;
}

export const useSessionStore = create<SessionState>()((set, get) => ({
  user: null,
  setUser: (user) => set({ user }),
  hasRole: (...roles) => !!get().user?.roles.some((r) => roles.includes(r)),
}));
