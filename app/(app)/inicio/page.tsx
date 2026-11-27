import type { Metadata } from "next";
import Link from "next/link";
import { Bell, Search } from "lucide-react";
import { PointsMapLoader } from "@/components/map/PointsMapLoader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { CategoryChips } from "@/components/points/CategoryChips";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Inicio" };

const CALI = { lat: 3.4516, lng: -76.532 };

/** 👤 Joshua — Figma: 02 Inicio (+ 02b/02c/02d filtros) y 01b Ubicación */
export default async function HomePage() {
  const user = await requireUser();
  const firstName = user.fullName.split(" ")[0];

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">Hola, {firstName}</h1>
          <p className="text-ink-500 text-sm">Encuentra un punto de reciclaje cercano</p>
        </div>
        {/* 👤 María José: punto naranja con getUnreadCount() */}
        <Link
          href="/notificaciones"
          aria-label="Notificaciones"
          className="border-line grid size-11 place-items-center rounded-full border bg-white"
        >
          <Bell className="size-5" aria-hidden />
        </Link>
      </header>

      <Link
        href="/buscar"
        className="border-line text-ink-500 flex items-center gap-3 rounded-xl border bg-white px-4 py-3"
      >
        <Search className="size-5" aria-hidden /> ¿Qué quieres reciclar?
      </Link>

      <CategoryChips />

      {/* Mapa ya funcionando con OpenStreetMap; falta pasarle los puntos reales */}
      <PointsMapLoader points={[]} center={CALI} />

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Puntos cercanos</h2>
          <Link href="/puntos" className="text-brand-700 text-sm font-semibold">
            Ver todos
          </Link>
        </div>
        <TodoScreen
          owner="Joshua"
          figma="02 Inicio · 02b/02c/02d Filtros · 01b Ubicación (pulso)"
          tasks={[
            "Pedir ubicación (navigator.geolocation) → useMapFilterStore.setLocation (01b Ubicación)",
            "Componente cliente que lea category + location del store y llame un Route Handler o Server Action con getNearbyPoints()",
            "Pasar los puntos al mapa y a la lista (PointCard con distancia, 'Abierto · cierra 9:00 p. m.', verificado)",
            "Al tocar un pin: hoja inferior (Overlay · Hoja pin) con link al detalle",
          ]}
        />
      </section>
    </div>
  );
}
