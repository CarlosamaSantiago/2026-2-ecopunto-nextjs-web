"use client";

import { LogOut } from "lucide-react";
import { logoutAction } from "@/app/(auth)/actions";
import { useSessionStore } from "@/store/session.store";
import { usePickupDraftStore } from "@/store/pickup-draft.store";

export function LogoutButton() {
  const setUser = useSessionStore((s) => s.setUser);
  const resetDraft = usePickupDraftStore((s) => s.reset);

  return (
    <form
      action={logoutAction}
      onSubmit={() => {
        setUser(null);
        resetDraft();
      }}
    >
      <button
        type="submit"
        className="text-danger flex w-full items-center gap-3 py-3 text-left font-semibold"
      >
        <LogOut className="size-5" aria-hidden /> Cerrar sesión
      </button>
    </form>
  );
}
