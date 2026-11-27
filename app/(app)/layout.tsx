import { Suspense } from "react";
import { BottomNav } from "@/components/layout/BottomNav";
import { SessionLoader } from "@/components/session/SessionLoader";

/**
 * Shell de la app del ciudadano (mobile-first como el Figma).
 * En escritorio se centra en una columna tipo celular.
 * La protección de estas rutas la hace proxy.ts (cookie) + requireUser() en cada página.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="bg-cream md:border-line mx-auto flex min-h-dvh w-full max-w-md flex-col md:border-x">
      <Suspense>
        <SessionLoader />
      </Suspense>
      <main className="flex-1 px-5 pt-6 pb-28">{children}</main>
      {/* usePathname() con cacheComponents debe ir dentro de <Suspense> */}
      <Suspense fallback={<div className="border-line h-16 border-t bg-white" />}>
        <BottomNav />
      </Suspense>
    </div>
  );
}
