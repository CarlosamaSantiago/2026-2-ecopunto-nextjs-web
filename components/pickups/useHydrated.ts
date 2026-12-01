"use client";

import { useSyncExternalStore } from "react";

// no escucha nada, solo se necesita para el hook
const subscribe = () => () => {};

// false en el servidor, true cuando ya cargo en el navegador
// sirve para no pintar el borrador antes de tiempo (el servidor no tiene sessionStorage)
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
