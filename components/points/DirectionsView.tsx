"use client";

import { useEffect, useState } from "react";
import { Car, ExternalLink, Footprints, LocateFixed } from "lucide-react";
import { PointsMapLoader } from "@/components/map/PointsMapLoader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { googleMapsDirectionsUrl, haversineKm, travelMinutes, wazeUrl } from "@/lib/points";
import { formatKm } from "@/lib/utils";
import type { CollectionPoint } from "@/types/api";
import { useUserLocation } from "./useUserLocation";

/**
 * 👤 Joshua — Cómo llegar (Figma 13 A: a pie · 13 B: en carro).
 * Muestra mi ubicación y el punto; la ruta exacta la da Google Maps o Waze.
 */
export function DirectionsView({ point }: { point: CollectionPoint }) {
  const { location, granted, status, request } = useUserLocation();
  const [mode, setMode] = useState<"walking" | "driving">("walking");
  const destination = { lat: point.latitude, lng: point.longitude };

  useEffect(() => {
    if (!granted) request();
  }, [granted, request]);

  const km = granted ? haversineKm(location, destination) : null;
  const minutes = km !== null ? travelMinutes(km)[mode] : null;
  const center = granted
    ? { lat: (location.lat + destination.lat) / 2, lng: (location.lng + destination.lng) / 2 }
    : destination;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2" role="group" aria-label="Cómo vas">
        <Chip
          selected={mode === "walking"}
          onClick={() => setMode("walking")}
          icon={<Footprints className="size-4" aria-hidden />}
        >
          A pie
        </Chip>
        <Chip
          selected={mode === "driving"}
          onClick={() => setMode("driving")}
          icon={<Car className="size-4" aria-hidden />}
        >
          En carro
        </Chip>
      </div>

      <PointsMapLoader
        points={[point]}
        center={center}
        zoom={granted && km !== null && km > 4 ? 12 : 14}
        userLocation={granted ? location : null}
        selectedId={point.id}
        className="rounded-card h-72 w-full"
      />

      <Card className="flex items-center justify-between gap-3">
        {km !== null && minutes !== null ? (
          <div>
            <p className="text-2xl font-bold">{minutes} min</p>
            <p className="text-ink-500 text-sm">
              {formatKm(km)} en línea recta · {mode === "walking" ? "caminando" : "en carro"} (aprox.)
            </p>
          </div>
        ) : (
          <p className="text-ink-500 text-sm">
            {status === "locating"
              ? "Buscando tu ubicación…"
              : "Activa tu ubicación para ver la distancia y el tiempo aproximado."}
          </p>
        )}
        {!granted && status !== "locating" && (
          <Button
            variant="ghost"
            size="sm"
            onClick={request}
            icon={<LocateFixed className="size-4" aria-hidden />}
          >
            Ubicarme
          </Button>
        )}
      </Card>

      <a
        href={googleMapsDirectionsUrl(destination, granted ? location : null, mode)}
        target="_blank"
        rel="noopener noreferrer"
        className="bg-brand-700 hover:bg-brand-800 inline-flex h-14 items-center justify-center gap-2 rounded-xl px-6 font-semibold text-white"
      >
        <ExternalLink className="size-4" aria-hidden /> Abrir en Google Maps
      </a>
      <a
        href={wazeUrl(destination)}
        target="_blank"
        rel="noopener noreferrer"
        className="border-brand-700 text-brand-700 hover:bg-brand-50 inline-flex h-11 items-center justify-center gap-2 rounded-xl border bg-white px-4 font-semibold"
      >
        <ExternalLink className="size-4" aria-hidden /> Abrir en Waze
      </a>
    </div>
  );
}
