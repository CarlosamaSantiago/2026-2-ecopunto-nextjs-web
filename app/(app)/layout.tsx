import { Suspense } from "react";
import { BottomNav } from "@/components/layout/BottomNav";
import { SessionLoader } from "@/components/session/SessionLoader";

/**
 * Shell de la app del ciudadano (mobile-first como el Figma).
 * Celular: columna con barra de navegación abajo.
 * Escritorio (md+): barra de navegación arriba y contenido más ancho.
 * La protección de estas rutas la hace proxy.ts (cookie) + requireUser() en cada página.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="bg-cream flex min-h-dvh flex-col">
      <Suspense>
        <SessionLoader />
      </Suspense>
      {/* usePathname() con cacheComponents debe ir dentro de <Suspense> */}
      <Suspense fallback={<div className="border-line h-16 border-t bg-white md:border-t-0 md:border-b" />}>
        <BottomNav />
      </Suspense>
      <main className="mx-auto w-full max-w-md flex-1 px-5 pt-6 pb-28 md:max-w-4xl md:px-8 md:pt-8 md:pb-12">
        {children}
      </main>
    </div>
  );
}
