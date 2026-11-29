import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TransactionItem } from "@/components/profile/TransactionItem";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { getMyTransactions } from "@/lib/api/pickups";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Historial de EcoPuntos" };

const pageOf = (value: string | string[] | undefined) => Math.max(1, Number(value) || 1);

/** 👤 Santiago — "Ver todo" del historial del perfil (paginado por URL). */
export default async function HistoryPage({ searchParams }: PageProps<"/perfil/historial">) {
  await requireUser();
  const { page } = await searchParams;
  // Si el módulo de recompensas no responde, la pantalla no se cae: avisa.
  const result = await getMyTransactions({ page: pageOf(page), limit: 10 }).catch(() => null);

  return (
    <>
      <PageHeader title="Historial de EcoPuntos" backHref="/perfil" />
      {!result ? (
        <EmptyState title="No pudimos cargar tu historial" description="Intenta de nuevo en un momento." />
      ) : result.data.length === 0 ? (
        <EmptyState
          title="Aún no tienes movimientos"
          description="Cada recolección o entrega en un punto te da EcoPuntos."
        />
      ) : (
        <div className="flex flex-col gap-4">
          <Card className="py-1">
            <ul>
              {result.data.map((tx) => (
                <TransactionItem key={tx.id} tx={tx} />
              ))}
            </ul>
          </Card>
          <Pagination meta={result.meta} basePath="/perfil/historial" />
        </div>
      )}
    </>
  );
}
