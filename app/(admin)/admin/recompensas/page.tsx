import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { FlashToast } from "@/components/admin/FlashToast";
import { RewardDeleteButton } from "@/components/admin/RewardDeleteButton";
import { PageHeader } from "@/components/layout/PageHeader";
import { RewardIcon } from "@/components/rewards/RewardIcon";
import { ButtonLink } from "@/components/ui/Button";
import { Badge, Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { getRewards } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import { parsePage } from "@/lib/points";
import { paginateArray } from "@/lib/rewards";
import { requireRole } from "@/lib/session";
import { formatPoints } from "@/lib/utils";

export const metadata: Metadata = { title: "Recompensas" };

const LIMIT = 5;

// admin: lista de cupones con crear, editar y eliminar
export default async function Page({ searchParams }: PageProps<"/admin/recompensas">) {
  await requireRole("admin");
  const sp = await searchParams;

  // aviso que llega en la url despues de crear o eliminar
  let flash: string | undefined;
  if (sp.creado) flash = "Cupón creado";
  if (sp.eliminado) flash = "Cupón eliminado";

  // trae todos los cupones y los parte en paginas de 5
  let result;
  let error: string | null = null;
  try {
    const rewards = await getRewards();
    result = paginateArray(rewards, parsePage(sp.page), LIMIT);
  } catch (e) {
    error = toUserMessage(e);
  }

  return (
    <div className="flex flex-col gap-5">
      <FlashToast message={flash} />
      <PageHeader
        title="Recompensas"
        subtitle={result ? `${result.meta.total} cupones activos` : undefined}
        action={
          <ButtonLink href="/admin/recompensas/nuevo" icon={<Plus className="size-4" aria-hidden />}>
            Nuevo cupón
          </ButtonLink>
        }
      />

      {error || !result ? (
        <EmptyState title="No pudimos cargar los cupones" description={error ?? undefined} />
      ) : result.data.length === 0 ? (
        <EmptyState
          title="Aún no hay cupones"
          action={
            <ButtonLink href="/admin/recompensas/nuevo" size="sm">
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
                    Cupón
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Costo
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Stock
                  </th>
                  <th scope="col" className="px-4 py-3">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-line divide-y">
                {result.data.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <RewardIcon name={r.icon} className="size-9" />
                        <div>
                          <p className="font-semibold">{r.title}</p>
                          <p className="text-ink-500 text-xs">{r.partner ?? "EcoPunto"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold">{formatPoints(r.cost)}</td>
                    <td className="px-4 py-3">
                      {r.stock === null ? (
                        <Badge tone="neutral">Ilimitado</Badge>
                      ) : r.stock === 0 ? (
                        <Badge tone="danger">Agotado</Badge>
                      ) : (
                        r.stock
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/admin/recompensas/${r.id}/editar`}
                          className="text-brand-700 hover:bg-brand-50 inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold"
                          aria-label={`Editar ${r.title}`}
                        >
                          <Pencil className="size-4" aria-hidden /> Editar
                        </Link>
                        <RewardDeleteButton id={r.id} title={r.title} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Pagination meta={result.meta} basePath="/admin/recompensas" />
        </>
      )}
    </div>
  );
}
