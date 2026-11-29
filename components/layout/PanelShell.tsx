import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { BrandName } from "./Brand";

/** Layout de escritorio para paneles (admin / operador): menú lateral + contenido. */
export function PanelShell({
  title,
  nav,
  children,
}: {
  title: string;
  nav: { href: string; label: string }[];
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="border-line bg-brand-700 border-b text-white md:w-64 md:border-r md:border-b-0">
        <div className="flex items-center justify-between px-5 py-4 md:block">
          <BrandName className="text-2xl" />
          <p className="text-sm text-white/70 md:mt-1">{title}</p>
        </div>
        <nav aria-label={title} className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="shrink-0 rounded-xl px-3 py-2 text-sm font-semibold text-white/90 hover:bg-white/10"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/inicio"
            className="flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm text-white/70 hover:bg-white/10 md:mt-6"
          >
            <ArrowLeft className="size-4" aria-hidden /> Volver a la app
          </Link>
        </nav>
      </aside>
      <main className="bg-cream min-w-0 flex-1 px-5 py-6 md:px-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
