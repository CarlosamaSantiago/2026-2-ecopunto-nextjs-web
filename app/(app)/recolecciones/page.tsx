import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PickupCard } from "@/components/pickups/PickupCard";
import { StatusFilter } from "@/components/pickups/StatusFilter";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { getPickups } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import { parseStatus } from "@/lib/pickups";
import { parsePage } from "@/lib/points";
import { requireRole } from "@/lib/session";
import { PICKUP_STATUS_LABEL } from "@/lib/utils";

export const metadata: Metadata = { title: "Mis recolecciones" };

// lista de mis recolecciones con filtro por estado y paginacion
export default async function Page({ searchParams }: PageProps<"/recolecciones">) {
  // admin y operador ven las recolecciones en su panel
  await requireRole("citizen");

  // lee ?status= y ?page= de la url
  const sp = await searchParams;
  const status = parseStatus(sp.status);
  const page = parsePage(sp.page);

  let result;
  let error: string | null = null;
  try {
    // pide 5 por pagina, el backend solo devuelve las mias
    result = await getPickups({ status, page, limit: 5 });
  } catch (e) {
    error = toUserMessage(e);
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Mis recolecciones"
        subtitle={result ? `${result.meta.total} en total` : undefined}
        backHref="/agendar"
      />
      {/* chips de filtro por estado */}
      <StatusFilter basePath="/recolecciones" current={status} />

      {/* error, lista vacia o la lista */}

      {error || !result ? (
        <EmptyState title="No pudimos cargar tus recolecciones" description={error ?? undefined} />
      ) : result.data.length === 0 ? (
        <EmptyState
          title={status ? `No tienes recolecciones "${PICKUP_STATUS_LABEL[status]}"` : "Aún no has agendado"}
          description="Pasamos por tu casa por tus pilas, electrónicos y aceite usado."
          action={
            <ButtonLink href="/agendar" size="sm" icon={<Plus className="size-4" aria-hidden />}>
              Agendar recolección
            </ButtonLink>
          }
        />
      ) : (
        <>
          <ul className="grid gap-3 md:grid-cols-2">
            {result.data.map((p) => (
              <li key={p.id}>
                <PickupCard pickup={p} />
              </li>
            ))}
          </ul>
          <Pagination meta={result.meta} basePath="/recolecciones" searchParams={{ status }} />
        </>
      )}
    </div>
  );
}
