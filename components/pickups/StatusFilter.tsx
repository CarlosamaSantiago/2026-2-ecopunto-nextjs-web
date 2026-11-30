import Link from "next/link";
import { PICKUP_STATUSES } from "@/lib/pickups";
import { cn, PICKUP_STATUS_LABEL } from "@/lib/utils";
import type { PickupStatus } from "@/types/api";

/**
 * 👤 María José — chips de filtro por estado. Son links (?status=): el filtro vive en la URL,
 * funciona sin JS y al volver atrás se conserva. Se reusa en el panel admin y el del operador.
 */
export function StatusFilter({ basePath, current }: { basePath: string; current?: PickupStatus }) {
  const options: { value?: PickupStatus; label: string }[] = [
    { label: "Todas" },
    ...PICKUP_STATUSES.map((s) => ({ value: s, label: PICKUP_STATUS_LABEL[s] })),
  ];
  return (
    <nav aria-label="Filtrar por estado" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {options.map((o) => {
        const active = o.value === current;
        return (
          <Link
            key={o.label}
            href={o.value ? `${basePath}?status=${o.value}` : basePath}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
              active
                ? "border-brand-700 bg-brand-700 text-white"
                : "border-line text-ink-700 hover:border-brand-300 bg-white",
            )}
          >
            {o.label}
          </Link>
        );
      })}
    </nav>
  );
}
