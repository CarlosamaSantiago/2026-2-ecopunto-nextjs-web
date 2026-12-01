import { Check, XCircle } from "lucide-react";
import { formatDateTime, PICKUP_STEPS, STEP_DESCRIPTION } from "@/lib/pickups";
import { cn, PICKUP_STATUS_LABEL } from "@/lib/utils";
import type { PickupStatus, PickupStatusLog } from "@/types/api";

// linea de tiempo: hechos con check verde, el actual resaltado y los pendientes en gris
// la hora de cada paso sale del historial que manda el backend
export function PickupTimeline({
  status,
  history = [],
}: {
  status: PickupStatus;
  history?: PickupStatusLog[];
}) {
  // busca en el historial cuando paso a ese estado
  const loggedAt = (s: PickupStatus) => history.find((h) => h.status === s)?.createdAt;

  // si se cancelo muestra un recuadro rojo en vez de los pasos
  if (status === "CANCELLED") {
    const at = loggedAt("CANCELLED");
    const note = history.find((h) => h.status === "CANCELLED")?.note;
    return (
      <div
        role="status"
        className="bg-danger-50 text-danger flex items-start gap-3 rounded-xl px-4 py-3 text-sm"
      >
        <XCircle className="mt-0.5 size-5 shrink-0" aria-hidden />
        <div>
          <p className="font-semibold">Recolección cancelada</p>
          <p>
            {note ?? "Ya no pasaremos por tu casa."}
            {at ? ` · ${formatDateTime(at)}` : ""}
          </p>
        </div>
      </div>
    );
  }

  // posicion del estado actual (0 = agendada)
  const current = PICKUP_STEPS.indexOf(status);

  return (
    <ol aria-label="Seguimiento de la recolección" className="flex flex-col">
      {PICKUP_STEPS.map((step, i) => {
        // hecho si esta antes del actual (o si ya se entrego todo)
        const done = i < current || status === "DELIVERED";
        // el paso en el que va ahora
        const isCurrent = i === current && status !== "DELIVERED";
        // hora en que llego a este paso
        const at = loggedAt(step);
        return (
          <li
            key={step}
            aria-current={i === current ? "step" : undefined}
            className="relative flex gap-3 pb-6 last:pb-0"
          >
            {i < PICKUP_STEPS.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-8 left-[15px] h-[calc(100%-2rem)] w-0.5",
                  i < current ? "bg-brand-700" : "bg-line",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 grid size-8 shrink-0 place-items-center rounded-full border-2",
                done && "border-brand-700 bg-brand-700 text-white",
                isCurrent && "border-brand-700 bg-brand-50 text-brand-700",
                !done && !isCurrent && "border-line text-ink-300 bg-white",
              )}
            >
              {done ? (
                <Check className="size-4" aria-hidden />
              ) : (
                <span className="size-2 rounded-full bg-current" />
              )}
            </span>
            <div className="pt-1">
              <p className={cn("font-semibold", !done && !isCurrent && "text-ink-500")}>
                {PICKUP_STATUS_LABEL[step]}
                {done && <span className="sr-only"> (completado)</span>}
                {isCurrent && <span className="sr-only"> (estado actual)</span>}
              </p>
              <p className="text-ink-500 text-sm">{STEP_DESCRIPTION[step]}</p>
              {at && <p className="text-ink-500 text-xs">{formatDateTime(at)}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
