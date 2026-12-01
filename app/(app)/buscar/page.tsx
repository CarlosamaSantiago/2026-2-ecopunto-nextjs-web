import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PointCard } from "@/components/points/PointCard";
import { SearchBar } from "@/components/points/SearchBar";
import { categoryStyle, TONE_ICON_CLASS } from "@/components/points/CategoryBadges";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Spinner";
import { getCategories, getPoints } from "@/lib/api/points";
import { toUserMessage } from "@/lib/api/client";
import { firstParam, parsePage } from "@/lib/points";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Buscar" };

/** 👤 Joshua — Figma: 15 Buscar · A (sin texto) / B (resultados) / C (sin resultados) */
export default async function Page({ searchParams }: PageProps<"/buscar">) {
  await requireUser();
  const sp = await searchParams;
  const search = firstParam(sp.search);
  const category = firstParam(sp.category);
  const page = parsePage(sp.page);

  return (
    <>
      <PageHeader title="Buscar" backHref="/inicio" />
      <Suspense fallback={<Skeleton className="h-28" />}>
        <SearchBar />
      </Suspense>
      <div className="mt-5">
        {search || category ? <Results search={search} category={category} page={page} /> : <WhatToRecycle />}
      </div>
    </>
  );
}

async function Results({ search, category, page }: { search?: string; category?: string; page: number }) {
  let result;
  try {
    result = await getPoints({ search, category, page, limit: 10 });
  } catch (error) {
    return <EmptyState title="No pudimos buscar" description={toUserMessage(error)} />;
  }

  if (result.data.length === 0) {
    return (
      <EmptyState
        title="Sin resultados"
        description={
          search
            ? `No encontramos puntos para "${search}". Revisa cómo lo escribiste o prueba con un barrio.`
            : "No hay puntos para esta categoría todavía."
        }
      />
    );
  }

  return (
    <section aria-label="Resultados" className="flex flex-col gap-3">
      <p className="text-ink-500 text-sm">
        {result.meta.total} {result.meta.total === 1 ? "punto encontrado" : "puntos encontrados"}
      </p>
      <ul className="grid gap-3 md:grid-cols-2">
        {result.data.map((p) => (
          <li key={p.id}>
            <PointCard point={p} />
          </li>
        ))}
      </ul>
      <Pagination meta={result.meta} basePath="/buscar" searchParams={{ search, category }} />
    </section>
  );
}

/** Estado A: sin búsqueda, ayuda a elegir qué reciclar (con las instrucciones de cada categoría). */
async function WhatToRecycle() {
  const categories = await getCategories().catch(() => []);
  return (
    <section aria-labelledby="what-title" className="flex flex-col gap-3">
      <h2 id="what-title" className="text-lg font-semibold">
        ¿Cómo entregar cada residuo?
      </h2>
      {categories.map((c) => {
        const { Icon, tone } = categoryStyle(c.slug);
        return (
          <Card key={c.id} className="flex gap-3">
            <span
              className={`grid size-10 shrink-0 place-items-center rounded-full ${TONE_ICON_CLASS[tone]}`}
            >
              <Icon className="size-5" aria-hidden />
            </span>
            <div>
              <h3 className="font-semibold">{c.name}</h3>
              <p className="text-ink-500 text-sm">{c.deliveryInstructions}</p>
            </div>
          </Card>
        );
      })}
    </section>
  );
}
