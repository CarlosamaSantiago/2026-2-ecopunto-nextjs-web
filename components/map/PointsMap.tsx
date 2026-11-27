"use client";

import { divIcon } from "leaflet";
import { CircleMarker, MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import type { CollectionPoint } from "@/types/api";

/**
 * Mapa base con OpenStreetMap (gratis, sin API key).
 * NO lo importen directo en una página: usen <PointsMapLoader> (Leaflet usa
 * `window` y rompe el render en el servidor).
 *
 * 👤 Joshua: personalízalo (selección de pin -> hoja inferior, etc.).
 */

const CATEGORY_COLOR: Record<string, string> = {
  pilas: "var(--color-battery)",
  electronicos: "var(--color-electronic)",
  aceite: "var(--color-oil)",
};

// Pin con divIcon: evita el bug clásico de Leaflet + bundlers con las imágenes del marcador.
const pinIcon = (color: string) =>
  divIcon({
    className: "",
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    html: `<svg width="32" height="40" viewBox="0 0 24 30" xmlns="http://www.w3.org/2000/svg"><path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.4 12 30 12 30s12-9.6 12-18.3C24 5.2 18.6 0 12 0z" fill="${color}"/><circle cx="12" cy="11.5" r="4.5" fill="white"/></svg>`,
  });

export interface PointsMapProps {
  points: Pick<CollectionPoint, "id" | "name" | "latitude" | "longitude" | "categories">[];
  center: { lat: number; lng: number };
  userLocation?: { lat: number; lng: number } | null;
  zoom?: number;
  onSelect?: (pointId: string) => void;
  className?: string;
}

export default function PointsMap({
  points,
  center,
  userLocation,
  zoom = 13,
  onSelect,
  className,
}: PointsMapProps) {
  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={zoom}
      scrollWheelZoom={false}
      className={className ?? "rounded-card h-64 w-full"}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {userLocation && (
        <CircleMarker
          center={[userLocation.lat, userLocation.lng]}
          radius={8}
          pathOptions={{ color: "white", weight: 3, fillColor: "var(--color-electronic)", fillOpacity: 1 }}
        />
      )}
      {points.map((p) => (
        <Marker
          key={p.id}
          position={[p.latitude, p.longitude]}
          icon={pinIcon(CATEGORY_COLOR[p.categories[0]?.slug ?? ""] ?? "var(--color-brand-700)")}
          eventHandlers={{ click: () => onSelect?.(p.id) }}
        >
          <Popup>{p.name}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
