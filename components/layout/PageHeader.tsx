import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

/** Encabezado de pantalla: flecha atrás (opcional) + título serif + acción a la derecha. */
export function PageHeader({
  title,
  subtitle,
  backHref,
  action,
}: {
  title: string;
  subtitle?: string;
  backHref?: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex items-start gap-3 pb-4">
      {backHref && (
        <Link
          href={backHref}
          aria-label="Volver"
          className="border-line text-ink-900 grid size-10 shrink-0 place-items-center rounded-full border bg-white"
        >
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
      )}
      <div className="flex-1">
        <h1 className="text-2xl leading-tight font-bold">{title}</h1>
        {subtitle && <p className="text-ink-500 mt-1 text-sm">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}
