import type { Metadata } from "next";
import Link from "next/link";
import { Eye } from "lucide-react";
import { AssignOperatorForm } from "@/components/admin/AssignOperatorForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { PickupStatusBadge } from "@/components/pickups/PickupStatusBadge";
import { StatusFilter } from "@/components/pickups/StatusFilter";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { getPickups } from "@/lib/api/pickups";
import { getUsers } from "@/lib/api/users";
import { toUserMessage } from "@/lib/api/client";
import { isFinished, parseStatus } from "@/lib/pickups";
import { parsePage } from "@/lib/points";
import { requireRole } from "@/lib/session";
import { formatDate, QUANTITY_LABEL, TIME_SLOT_LABEL } from "@/lib/utils";

export const metadata: Metadata = { title: "Recolecciones" };

// admin: todas las recolecciones con filtro y asignar operador
export default async function Page({ searchParams }: PageProps<"/admin/recolecciones">) {
  await requireRole("admin");

  // filtro y pagina de la url
  const sp = await searchParams;
  const status = parseStatus(sp.status);
  const page = parsePage(sp.page);

  let data;
  try {
    // trae las recolecciones (al admin le llegan todas) y los operadores
    const [pickups, operators] = await Promise.all([
      getPickups({ status, page, limit: 10 }),
      getUsers({ role: "operator", limit: 100 }),
    ]);
    // solo los operadores activos se pueden asignar
    const activeOperators = operators.data.filter((o) => o.isActive);
    data = { pickups, operators: activeOperators };
  } catch (error) {
    return (
      <>
        <PageHeader title="Recolecciones" />
        <EmptyState title="No pudimos cargar las recolecciones" description={toUserMessage(error)} />
      </>
    );
  }
  const { pickups, operators } = data;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Recolecciones" subtitle={`${pickups.meta.total} recolecciones`} />
      <StatusFilter basePath="/admin/recolecciones" current={status} />

      {pickups.data.length === 0 ? (
        <EmptyState title="No hay recolecciones con ese estado" />
      ) : (
        <>
          <Card className="overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="bg-sand text-ink-700">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Fecha
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Ciudadano
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Dirección y residuos
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Estado
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Operador
                  </th>
                  <th scope="col" className="px-4 py-3">
                    <span className="sr-only">Ver</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-line divide-y">
                {pickups.data.map((p) => (
                  <tr key={p.id} aria-label={`Recolección en ${p.addressLine} el ${p.scheduledDate}`}>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-semibold capitalize">{formatDate(p.scheduledDate)}</p>
                      <p className="text-ink-500 text-xs">{TIME_SLOT_LABEL[p.timeSlot]}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{p.user?.fullName ?? "—"}</p>
                      <p className="text-ink-500 text-xs">{p.user?.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p>{p.addressLine}</p>
                      <p className="text-ink-500 text-xs">
                        {p.items.map((i) => `${i.category.name} (${QUANTITY_LABEL[i.quantity]})`).join(" · ")}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <PickupStatusBadge status={p.status} />
                    </td>
                    <td className="px-4 py-3">
                      {isFinished(p.status) ? (
                        <span className="text-ink-500">{p.operator?.fullName ?? "—"}</span>
                      ) : (
                        <AssignOperatorForm
                          pickupId={p.id}
                          operators={operators}
                          currentOperatorId={p.operator?.id}
                        />
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/recolecciones/${p.id}`}
                        className="text-brand-700 hover:bg-brand-50 inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold"
                        aria-label={`Ver seguimiento de la recolección en ${p.addressLine}`}
                      >
                        <Eye className="size-4" aria-hidden /> Ver
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Pagination meta={pickups.meta} basePath="/admin/recolecciones" searchParams={{ status }} />
        </>
      )}
    </div>
  );
}
