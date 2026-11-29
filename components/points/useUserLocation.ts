"use client";

import { useCallback, useState } from "react";
import { useMapFilterStore } from "@/store/map-filter.store";

export type LocationStatus = "idle" | "locating" | "granted" | "denied" | "unsupported";

/**
 * 👤 Joshua — pide la ubicación del navegador (Figma 01b Ubicación) y la guarda
 * en useMapFilterStore, que comparten inicio, cómo llegar y buscar.
 */
export function useUserLocation() {
  const location = useMapFilterStore((s) => s.location);
  const granted = useMapFilterStore((s) => s.locationGranted);
  const setLocation = useMapFilterStore((s) => s.setLocation);
  const [status, setStatus] = useState<LocationStatus>(granted ? "granted" : "idle");

  const request = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("unsupported");
      return;
    }
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation(pos.coords.latitude, pos.coords.longitude);
        setStatus("granted");
      },
      () => setStatus("denied"),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 5 * 60_000 },
    );
  }, [setLocation]);

  return { location, granted, status: granted ? "granted" : status, request };
}
