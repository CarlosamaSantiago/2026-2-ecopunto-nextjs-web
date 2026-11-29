"use client";

import { divIcon } from "leaflet";
import { useEffect } from "react";
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { CollectionPoint } from "@/types/api";

/**
 * Mapa base con OpenStreetMap (gratis, sin API key).
 * NO lo importen directo en una página: usen <PointsMapLoader> (Leaflet usa
 * `window` y rompe el render en el servidor).
 *
 * 👤 Joshua: selección de pin (onSelect + selectedId), recentrar al cambiar
 * `center` y clic en el mapa (onMapClick, lo usa el formulario de admin).
 */

const CATEGORY_COLOR: Record<string, string> = {
  pilas: "var(--color-battery)",
  electronicos: "var(--color-electronic)",
  aceite: "var(--color-oil)",
};

// Pin con divIcon: evita el bug clásico de Leaflet + bundlers con las imágenes del marcador.
const pinIcon = (color: string, selected = false) => {
  const [w, h] = selected ? [40, 50] : [32, 40];
  return divIcon({
    className: "",
    iconSize: [w, h],
    iconAnchor: [w / 2, h],
    html: `<svg width="${w}" height="${h}" viewBox="0 0 24 30" xmlns="http://www.w3.org/2000/svg"><path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.4 12 30 12 30s12-9.6 12-18.3C24 5.2 18.6 0 12 0z" fill="${color}" stroke="white" stroke-width="${selected ? 1.5 : 0}"/><circle cx="12" cy="11.5" r="4.5" fill="white"/></svg>`,
  });
};

/** MapContainer solo usa `center` al montar: esto lo mueve cuando cambia. */
function Recenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom());
  }, [map, lat, lng]);
  return null;
}

function ClickHandler({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onMapClick(e.latlng.lat, e.latlng.lng) });
  return null;
}

export interface PointsMapProps {
  points: Pick<CollectionPoint, "id" | "name" | "latitude" | "longitude" | "categories">[];
  center: { lat: number; lng: number };
  userLocation?: { lat: number; lng: number } | null;
  zoom?: number;
  onSelect?: (pointId: string) => void;
  selectedId?: string | null;
  onMapClick?: (lat: number, lng: number) => void;
  /** false = sin Popup en los pines (cuando la página muestra su propia hoja). */
  popups?: boolean;
  className?: string;
}

export default function PointsMap({
  points,
  center,
  userLocation,
  zoom = 13,
  onSelect,
  selectedId,
  onMapClick,
  popups = true,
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
      <Recenter lat={center.lat} lng={center.lng} />
      {onMapClick && <ClickHandler onMapClick={onMapClick} />}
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
          title={p.name}
          icon={pinIcon(
            CATEGORY_COLOR[p.categories[0]?.slug ?? ""] ?? "var(--color-brand-700)",
            p.id === selectedId,
          )}
          zIndexOffset={p.id === selectedId ? 1000 : 0}
          eventHandlers={{ click: () => onSelect?.(p.id) }}
        >
          {popups && <Popup>{p.name}</Popup>}
        </Marker>
      ))}
    </MapContainer>
  );
}
