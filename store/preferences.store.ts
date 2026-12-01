import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * 👤 Santiago — Preferencias del usuario en este dispositivo (toggle de
 * "Notificaciones" del Figma 12 Perfil). Se guarda en localStorage.
 */
interface PreferencesState {
  notificationsEnabled: boolean;
  setNotificationsEnabled: (enabled: boolean) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      notificationsEnabled: true,
      setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
    }),
    { name: "ecopunto-preferences", storage: createJSONStorage(() => localStorage) },
  ),
);
