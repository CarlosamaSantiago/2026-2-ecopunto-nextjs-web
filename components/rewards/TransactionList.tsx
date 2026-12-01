import { formatDateTime } from "@/lib/pickups";
import { cn, formatPoints } from "@/lib/utils";
import type { EcoPointTransaction } from "@/types/api";

// historial de ecopuntos: en verde lo que gano y en rojo lo que gasto
export function TransactionList({ transactions }: { transactions: EcoPointTransaction[] }) {
  return (
    <ul className="divide-line flex flex-col divide-y">
      {transactions.map((t) => {
        const isGain = t.amount >= 0;
        return (
          <li key={t.id} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{t.description}</p>
              <p className="text-ink-500 text-xs">{formatDateTime(t.createdAt)}</p>
            </div>
            <span className={cn("shrink-0 font-bold", isGain ? "text-brand-700" : "text-danger")}>
              {isGain ? "+" : "−"}
              {formatPoints(Math.abs(t.amount))}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
