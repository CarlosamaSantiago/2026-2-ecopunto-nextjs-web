"use client";

import { Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePreferencesStore } from "@/store/preferences.store";

/** Switch "Notificaciones" del Figma 12 Perfil (preferencia guardada en Zustand + localStorage). */
export function NotificationsToggle() {
  const enabled = usePreferencesStore((s) => s.notificationsEnabled);
  const setEnabled = usePreferencesStore((s) => s.setNotificationsEnabled);

  return (
    <div className="border-line flex items-center gap-3 border-b py-3">
      <Bell className="text-ink-700 size-5" aria-hidden />
      <span id="notifications-label">Notificaciones</span>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-labelledby="notifications-label"
        onClick={() => setEnabled(!enabled)}
        className={cn(
          "relative ml-auto h-7 w-12 rounded-full transition-colors",
          enabled ? "bg-brand-700" : "bg-ink-300",
        )}
      >
        <span
          className={cn(
            "absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform",
            enabled && "translate-x-5",
          )}
        />
      </button>
    </div>
  );
}
