"use client";

import { PointsMapLoader } from "@/components/map/PointsMapLoader";
import type { CollectionPoint } from "@/types/api";

/** 👤 Joshua — mapa pequeño de un solo punto (detalle). */
export function PointLocationMap({ point }: { point: CollectionPoint }) {
  return (
    <PointsMapLoader
      points={[point]}
      center={{ lat: point.latitude, lng: point.longitude }}
      zoom={15}
      selectedId={point.id}
      className="rounded-card h-44 w-full"
    />
  );
}
