import { formatDateTime } from "@/lib/pickups";
import { cn, formatPoints } from "@/lib/utils";
import type { EcoPointTransaction } from "@/types/api";

/** 👤 María José — historial del libro contable: +50 recolección, −500 canje... */
export function TransactionList({ transactions }: { transactions: EcoPointTransaction[] }) {
  return (
    <ul className="divide-line flex flex-col divide-y">
      {transactions.map((t) => (
        <li key={t.id} className="flex items-center justify-between gap-3 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{t.description}</p>
            <p className="text-ink-500 text-xs">{formatDateTime(t.createdAt)}</p>
          </div>
          <span className={cn("shrink-0 font-bold", t.amount >= 0 ? "text-brand-700" : "text-danger")}>
            {t.amount >= 0 ? "+" : "−"}
            {formatPoints(Math.abs(t.amount))}
          </span>
        </li>
      ))}
    </ul>
  );
}
