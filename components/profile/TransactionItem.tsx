import { MapPin, Tag, Truck, Wrench } from "lucide-react";
import type { EcoPointTransaction, EcoPointTransactionType } from "@/types/api";
import { cn, formatPoints } from "@/lib/utils";

const ICONS: Record<EcoPointTransactionType, typeof Truck> = {
  PICKUP: Truck,
  DROP_OFF: MapPin,
  REDEMPTION: Tag,
  ADJUSTMENT: Wrench,
};

const TITLES: Record<EcoPointTransactionType, string> = {
  PICKUP: "Recolección a domicilio",
  DROP_OFF: "Entrega en punto",
  REDEMPTION: "Canje de cupón",
  ADJUSTMENT: "Ajuste de EcoPuntos",
};

const shortDate = (iso: string) =>
  new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", timeZone: "America/Bogota" }).format(
    new Date(iso),
  );

/** Fila del historial de EcoPuntos (Figma 12 Perfil · Historial): "+50", "−500"... */
export function TransactionItem({ tx }: { tx: EcoPointTransaction }) {
  const Icon = ICONS[tx.type] ?? Wrench;
  const positive = tx.amount >= 0;

  return (
    <li className="border-line flex items-center gap-3 border-b py-3 last:border-0">
      <span className="bg-brand-50 text-brand-700 grid size-10 shrink-0 place-items-center rounded-xl">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{TITLES[tx.type] ?? "Movimiento"}</p>
        <p className="text-ink-500 truncate text-xs">
          {shortDate(tx.createdAt)} · {tx.description}
        </p>
      </div>
      <span className={cn("font-bold", positive ? "text-brand-700" : "text-danger")}>
        {positive ? "+" : "−"}
        {formatPoints(Math.abs(tx.amount))}
      </span>
    </li>
  );
}
