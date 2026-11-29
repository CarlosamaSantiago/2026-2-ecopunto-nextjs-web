import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { AdminSearch } from "@/components/admin/AdminSearch";
import { FlashToast } from "@/components/admin/FlashToast";
import { PageHeader } from "@/components/layout/PageHeader";
import { CategoryBadges } from "@/components/points/CategoryBadges";
import { ButtonLink } from "@/components/ui/Button";
import { Badge, Card, VerifiedBadge } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { getPoints } from "@/lib/api/points";
import { toUserMessage } from "@/lib/api/client";
import { firstParam, parsePage } from "@/lib/points";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Puntos de recolección" };

/** 👤 Joshua — Panel admin: lista paginada con búsqueda. */
export default async function Page({ searchParams }: PageProps<"/admin/puntos">) {
  await requireRole("admin");
  const sp = await searchParams;
  const search = firstParam(sp.search);
  const page = parsePage(sp.page);
  const flash = sp.creado ? "Punto creado" : sp.eliminado ? "Punto eliminado" : undefined;

  let result;
  let error: string | null = null;
  try {
    result = await getPoints({ search, page, limit: 10 });
  } catch (e) {
    error = toUserMessage(e);
  }

  return (
    <div className="flex flex-col gap-5">
      <FlashToast message={flash} />
      <PageHeader
        title="Puntos de recolección"
        subtitle={result ? `${result.meta.total} puntos activos` : undefined}
        action={
          <ButtonLink href="/admin/puntos/nuevo" icon={<Plus className="size-4" aria-hidden />}>
            Nuevo punto
          </ButtonLink>
        }
      />
      <AdminSearch defaultValue={search} placeholder="Nombre, barrio o dirección" />

      {error || !result ? (
        <EmptyState title="No pudimos cargar los puntos" description={error ?? undefined} />
      ) : result.data.length === 0 ? (
        <EmptyState
          title={search ? `Sin resultados para "${search}"` : "Aún no hay puntos"}
          action={
            <ButtonLink href="/admin/puntos/nuevo" size="sm">
              Crear el primero
            </ButtonLink>
          }
        />
      ) : (
        <>
          <Card className="overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="bg-sand text-ink-700">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Punto
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Barrio
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Recibe
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Sello
                  </th>
                  <th scope="col" className="px-4 py-3">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-line divide-y">
                {result.data.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{p.name}</p>
                      <p className="text-ink-500 text-xs">{p.address}</p>
                    </td>
                    <td className="px-4 py-3">{p.neighborhood}</td>
                    <td className="px-4 py-3">
                      <CategoryBadges categories={p.categories} />
                    </td>
                    <td className="px-4 py-3">
                      {p.isVerified ? <VerifiedBadge /> : <Badge tone="neutral">Sin sello</Badge>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/puntos/${p.id}/editar`}
                        className="text-brand-700 hover:bg-brand-50 inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold"
                        aria-label={`Editar ${p.name}`}
                      >
                        <Pencil className="size-4" aria-hidden /> Editar
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Pagination meta={result.meta} basePath="/admin/puntos" searchParams={{ search }} />
        </>
      )}
    </div>
  );
}
