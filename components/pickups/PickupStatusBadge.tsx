import { Badge } from "@/components/ui/Card";
import { PICKUP_STATUS_LABEL } from "@/lib/utils";
import type { PickupStatus } from "@/types/api";

// color de cada estado, el mismo en toda la app
const TONE: Record<PickupStatus, "neutral" | "electronic" | "oil" | "brand" | "danger"> = {
  SCHEDULED: "electronic",
  ON_THE_WAY: "oil",
  PICKED_UP: "neutral",
  DELIVERED: "brand",
  CANCELLED: "danger",
};

// etiqueta del estado (ej: "Agendada" en azul)
export function PickupStatusBadge({ status }: { status: PickupStatus }) {
  return <Badge tone={TONE[status]}>{PICKUP_STATUS_LABEL[status]}</Badge>;
}
