"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { LocateFixed, MapPin, X } from "lucide-react";
import { fetchNearbyAction } from "@/app/(app)/inicio/actions";
import { PointsMapLoader } from "@/components/map/PointsMapLoader";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";
import { useMapFilterStore } from "@/store/map-filter.store";
import type { NearbyCollectionPoint } from "@/types/api";
import { PointCard } from "./PointCard";
import { useUserLocation } from "./useUserLocation";

/**
 * 👤 Joshua — Inicio (Figma 02 Inicio · 02b/c/d filtros · 01b Ubicación · Hoja pin).
 * Lee categoría y ubicación de useMapFilterStore, pide los puntos al recomendador
 * y los muestra en el mapa y en la lista. Al tocar un pin abre la hoja inferior.
 */
export function NearbyExplorer() {
  const category = useMapFilterStore((s) => s.category);
  const { location, granted, status, request } = useUserLocation();
  const [points, setPoints] = useState<NearbyCollectionPoint[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [reloadKey, setReloadKey] = useState(0);

  // Pide la ubicación una vez al entrar (si el usuario no la ha dado).
  useEffect(() => {
    if (!granted) request();
  }, [granted, request]);

  useEffect(() => {
    startTransition(async () => {
      const res = await fetchNearbyAction({ lat: location.lat, lng: location.lng, category });
      if (res.ok) {
        setPoints(res.points);
        setError(null);
      } else {
        setError(res.message);
      }
      setSelectedId(null);
    });
  }, [location.lat, location.lng, category, reloadKey]);

  const selected = points?.find((p) => p.id === selectedId) ?? null;

  return (
    <>
      <LocationBanner status={status} onRetry={request} />

      <div className="relative">
        <PointsMapLoader
          points={points ?? []}
          center={location}
          userLocation={granted ? location : null}
          selectedId={selectedId}
          onSelect={setSelectedId}
          popups={false}
          className="rounded-card h-72 w-full"
        />
        {selected && (
          <div
            role="dialog"
            aria-label={`Punto seleccionado: ${selected.name}`}
            className="absolute inset-x-2 bottom-2 z-[500]"
          >
            <div className="relative">
              <PointCard point={selected} distanceKm={selected.distanceKm} className="pr-10 shadow-lg" />
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Cerrar"
                className="text-ink-500 hover:bg-sand absolute top-2 right-2 grid size-8 place-items-center rounded-full"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          </div>
        )}
      </div>

      <section aria-busy={pending} aria-live="polite">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Puntos cercanos</h2>
          <Link href="/puntos" className="text-brand-700 text-sm font-semibold">
            Ver todos
          </Link>
        </div>

        {error ? (
          <EmptyState
            title="No pudimos cargar los puntos"
            description={error}
            action={
              <Button variant="secondary" size="sm" onClick={() => setReloadKey((k) => k + 1)}>
                Reintentar
              </Button>
            }
          />
        ) : points === null ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        ) : points.length === 0 ? (
          <EmptyState
            title="No hay puntos cerca"
            description="Prueba con otra categoría o mira todos los puntos de Cali."
            action={
              <ButtonLink href="/puntos" variant="secondary" size="sm">
                Ver todos los puntos
              </ButtonLink>
            }
          />
        ) : (
          <ul className={cn("flex flex-col gap-3 transition-opacity", pending && "opacity-60")}>
            {points.slice(0, 5).map((p) => (
              <li key={p.id}>
                <PointCard point={p} distanceKm={p.distanceKm} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function LocationBanner({
  status,
  onRetry,
}: {
  status: ReturnType<typeof useUserLocation>["status"];
  onRetry: () => void;
}) {
  if (status === "granted") return null;
  const text =
    status === "locating"
      ? "Buscando tu ubicación…"
      : status === "denied"
        ? "No pudimos usar tu ubicación. Te mostramos puntos cerca del centro de Cali."
        : status === "unsupported"
          ? "Tu navegador no comparte ubicación. Te mostramos puntos cerca del centro de Cali."
          : "Mostrando puntos cerca del centro de Cali.";

  return (
    <div className="bg-sand text-ink-700 flex items-center gap-3 rounded-xl px-4 py-3 text-sm">
      <span className="relative grid size-8 shrink-0 place-items-center">
        {status === "locating" && (
          <span className="bg-electronic/30 absolute inset-0 animate-ping rounded-full" aria-hidden />
        )}
        <MapPin className="text-electronic relative size-5" aria-hidden />
      </span>
      <p className="flex-1">{text}</p>
      {status !== "locating" && status !== "unsupported" && (
        <Button
          variant="ghost"
          size="sm"
          icon={<LocateFixed className="size-4" aria-hidden />}
          onClick={onRetry}
        >
          Usar mi ubicación
        </Button>
      )}
    </div>
  );
}
