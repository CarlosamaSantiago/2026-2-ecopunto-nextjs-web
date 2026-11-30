"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * 👤 María José — false en el servidor y durante la hidratación, true después.
 * El borrador vive en sessionStorage (solo existe en el navegador): si lo pintamos
 * antes de hidratar, el HTML del servidor (vacío) no coincide y React se queja.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
