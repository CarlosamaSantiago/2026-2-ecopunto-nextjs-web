import type { Metadata } from "next";
import { Ticket } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ImpactGrid } from "@/components/rewards/ImpactGrid";
import { RewardCard } from "@/components/rewards/RewardCard";
import { RewardsHeader } from "@/components/rewards/RewardsHeader";
import { TransactionList } from "@/components/rewards/TransactionList";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { getMyRedemptions, getMyTransactions, getRewards, getRewardsSummary } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import { formatDateTime } from "@/lib/pickups";
import { parsePage } from "@/lib/points";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Mis recompensas" };

/** 👤 María José — Figma: 10 Recompensas + 11 Overlay · Canje exitoso */
export default async function Page({ searchParams }: PageProps<"/recompensas">) {
  await requireUser();
  const page = parsePage((await searchParams).page);

  let data;
  try {
    // 4 llamadas en paralelo: no esperamos una para pedir la otra.
    const [summary, rewards, transactions, redemptions] = await Promise.all([
      getRewardsSummary(),
      getRewards(),
      getMyTransactions({ page, limit: 5 }),
      getMyRedemptions(),
    ]);
    data = { summary, rewards, transactions, redemptions };
  } catch (error) {
    return (
      <>
        <PageHeader title="Mis recompensas" />
        <EmptyState title="No pudimos cargar tus recompensas" description={toUserMessage(error)} />
      </>
    );
  }
  const { summary, rewards, transactions, redemptions } = data;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Mis recompensas" />
      <RewardsHeader points={summary.ecoPoints} />

      <dl className="grid grid-cols-3 gap-3 text-center">
        {[
          ["Recolecciones", summary.stats.pickups],
          ["Puntos visitados", summary.stats.pointsVisited],
          ["Cupones", summary.stats.coupons],
        ].map(([label, value]) => (
          <Card key={label} className="px-2 py-3">
            <dt className="text-ink-500 text-xs">{label}</dt>
            <dd className="text-xl font-bold">{value}</dd>
          </Card>
        ))}
      </dl>

      <ImpactGrid impact={summary.impact} />

      <section aria-labelledby="catalog-title">
        <h2 id="catalog-title" className="mb-3 text-lg font-semibold">
          Canjea tus puntos
        </h2>
        {rewards.length === 0 ? (
          <EmptyState title="Pronto habrá cupones" description="Estamos sumando comercios aliados." />
        ) : (
          <ul className="flex flex-col gap-3">
            {rewards.map((r) => (
              <li key={r.id}>
                <RewardCard reward={r} balance={summary.ecoPoints} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="coupons-title">
        <h2 id="coupons-title" className="mb-3 text-lg font-semibold">
          Mis cupones
        </h2>
        {redemptions.length === 0 ? (
          <p className="text-ink-500 text-sm">Aún no has canjeado cupones.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {redemptions.map((r) => (
              <li key={r.id}>
                <Card className="flex items-center gap-3 py-3">
                  <Ticket className="text-brand-700 size-5 shrink-0" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{r.reward.title}</p>
                    <p className="text-ink-500 text-xs">{formatDateTime(r.createdAt)}</p>
                  </div>
                  <span className="bg-sand rounded-lg px-2 py-1 font-mono text-xs font-bold">{r.code}</span>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="history-title" className="flex flex-col gap-3">
        <h2 id="history-title" className="text-lg font-semibold">
          Historial de EcoPuntos
        </h2>
        {transactions.data.length === 0 ? (
          <p className="text-ink-500 text-sm">Todavía no tienes movimientos.</p>
        ) : (
          <Card className="py-1">
            <TransactionList transactions={transactions.data} />
          </Card>
        )}
        <Pagination meta={transactions.meta} basePath="/recompensas" />
      </section>
    </div>
  );
}
