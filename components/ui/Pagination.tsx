import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Paginated } from "@/types/api";
import { cn } from "@/lib/utils";

/**
 * Paginación por URL (?page=2): funciona sin JS, se puede compartir el link
 * y el botón "atrás" del navegador hace lo esperado.
 *
 *   <Pagination meta={result.meta} basePath="/admin/puntos" searchParams={{ search }} />
 */
export function Pagination({
  meta,
  basePath,
  searchParams = {},
}: {
  meta: Paginated<unknown>["meta"];
  basePath: string;
  searchParams?: Record<string, string | undefined>;
}) {
  if (meta.totalPages <= 1) return null;

  const href = (page: number) => {
    const params = new URLSearchParams(
      Object.entries({ ...searchParams, page: String(page) }).filter((e): e is [string, string] => !!e[1]),
    );
    return `${basePath}?${params}`;
  };

  const linkClass = (disabled: boolean) =>
    cn(
      "inline-flex h-10 items-center gap-1 rounded-xl border border-line bg-white px-3 text-sm font-semibold",
      disabled ? "pointer-events-none opacity-40" : "text-brand-700 hover:bg-brand-50",
    );

  return (
    <nav aria-label="Paginación" className="flex items-center justify-between gap-3">
      <Link href={href(meta.page - 1)} className={linkClass(meta.page <= 1)} aria-disabled={meta.page <= 1}>
        <ChevronLeft className="size-4" aria-hidden /> Anterior
      </Link>
      <span className="text-ink-500 text-sm">
        Página {meta.page} de {meta.totalPages} · {meta.total} resultados
      </span>
      <Link
        href={href(meta.page + 1)}
        className={linkClass(meta.page >= meta.totalPages)}
        aria-disabled={meta.page >= meta.totalPages}
      >
        Siguiente <ChevronRight className="size-4" aria-hidden />
      </Link>
    </nav>
  );
}
