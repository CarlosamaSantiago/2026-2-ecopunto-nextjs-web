import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { BellLink, NotificationBell } from "@/components/notifications/NotificationBell";
import { CategoryChips } from "@/components/points/CategoryChips";
import { NearbyExplorer } from "@/components/points/NearbyExplorer";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Inicio" };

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
        {/* 👤 María José: campana con punto naranja si hay notificaciones sin leer */}
        <Suspense fallback={<BellLink />}>
          <NotificationBell />
        </Suspense>
      </header>

      <Link
        href="/buscar"
        className="border-line text-ink-500 flex items-center gap-3 rounded-xl border bg-white px-4 py-3"
      >
        <Search className="size-5" aria-hidden /> ¿Qué quieres reciclar?
      </Link>

      <CategoryChips />

      <NearbyExplorer />
    </div>
  );
}
