import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { CATEGORY_OPTIONS } from "@/components/points/category-options";
import { PointCard } from "@/components/points/PointCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { getPoints } from "@/lib/api/points";
import { toUserMessage } from "@/lib/api/client";
import { firstParam, parsePage } from "@/lib/points";
import { requireUser } from "@/lib/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Todos los puntos" };

const chipClass = (selected: boolean) =>
  cn(
    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
    selected
      ? "border-brand-700 bg-brand-700 text-white"
      : "border-line bg-white text-ink-700 hover:border-brand-300",
  );

/** 👤 Joshua — Figma: 16 Todos los puntos. Filtros por URL (funcionan sin JS y se pueden compartir). */
export default async function Page({ searchParams }: PageProps<"/puntos">) {
  await requireUser();
  const sp = await searchParams;
  const category = firstParam(sp.category);
  const verified = firstParam(sp.verified) === "true";
  const page = parsePage(sp.page);

  const href = (next: { category?: string; verified?: boolean }) => {
    const params = new URLSearchParams();
    const c = "category" in next ? next.category : category;
    const v = "verified" in next ? next.verified : verified;
    if (c && c !== "todos") params.set("category", c);
    if (v) params.set("verified", "true");
    const qs = params.toString();
    return qs ? `/puntos?${qs}` : "/puntos";
  };

  let result;
  let error: string | null = null;
  try {
    result = await getPoints({ category, verified: verified || undefined, page, limit: 10 });
  } catch (e) {
    error = toUserMessage(e);
  }

  return (
    <>
      <PageHeader title="Todos los puntos" subtitle="Puntos de recolección en Cali" backHref="/inicio" />

      <nav aria-label="Filtros" className="flex flex-col gap-3">
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
          {CATEGORY_OPTIONS.map((o) => {
            const selected = (category ?? "todos") === o.value;
            return (
              <Link
                key={o.value}
                href={href({ category: o.value })}
                aria-current={selected ? "true" : undefined}
                className={chipClass(selected)}
              >
                {o.icon}
                {o.label}
              </Link>
            );
          })}
        </div>
        <Link
          href={href({ verified: !verified })}
          role="switch"
          aria-checked={verified}
          className={cn(chipClass(verified), "self-start")}
        >
          <BadgeCheck className="size-4" aria-hidden /> Solo verificados
        </Link>
      </nav>

      <div className="mt-5 flex flex-col gap-3">
        {error || !result ? (
          <EmptyState title="No pudimos cargar los puntos" description={error ?? undefined} />
        ) : result.data.length === 0 ? (
          <EmptyState title="No hay puntos con estos filtros" description="Prueba quitando algún filtro." />
        ) : (
          <>
            <p className="text-ink-500 text-sm">{result.meta.total} puntos</p>
            <ul className="grid gap-3 md:grid-cols-2">
              {result.data.map((p) => (
                <li key={p.id}>
                  <PointCard point={p} />
                </li>
              ))}
            </ul>
            <Pagination
              meta={result.meta}
              basePath="/puntos"
              searchParams={{ category, verified: verified ? "true" : undefined }}
            />
          </>
        )}
      </div>
    </>
  );
}
