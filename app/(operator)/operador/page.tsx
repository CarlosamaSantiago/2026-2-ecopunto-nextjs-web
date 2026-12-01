import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { OperatorPickupCard } from "@/components/operator/OperatorPickupCard";
import { StatusFilter } from "@/components/pickups/StatusFilter";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { getPickups } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import { parseStatus } from "@/lib/pickups";
import { parsePage } from "@/lib/points";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Recolecciones asignadas" };

// panel del operador: sus recolecciones asignadas para avanzar de estado
export default async function Page({ searchParams }: PageProps<"/operador">) {
  // solo operador o admin
  await requireRole("operator", "admin");

  // filtro y pagina de la url
  const sp = await searchParams;
  const status = parseStatus(sp.status);
  const page = parsePage(sp.page);

  let result;
  let error: string | null = null;
  try {
    // el backend solo le devuelve las que tiene asignadas
    result = await getPickups({ status, page, limit: 5 });
  } catch (e) {
    error = toUserMessage(e);
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Recolecciones asignadas"
        subtitle="Avanza cada recolección: En camino → Recogida → Entregada"
      />
      <StatusFilter basePath="/operador" current={status} />

      {error || !result ? (
        <EmptyState title="No pudimos cargar tus recolecciones" description={error ?? undefined} />
      ) : result.data.length === 0 ? (
        <EmptyState
          title="No tienes recolecciones aquí"
          description="Cuando el administrador te asigne una, aparecerá en esta lista."
        />
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {result.data.map((p) => (
              <li key={p.id}>
                <OperatorPickupCard pickup={p} />
              </li>
            ))}
          </ul>
          <Pagination meta={result.meta} basePath="/operador" searchParams={{ status }} />
        </>
      )}
    </div>
  );
}
