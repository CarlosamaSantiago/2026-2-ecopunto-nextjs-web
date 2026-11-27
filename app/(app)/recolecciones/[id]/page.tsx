import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Seguimiento" };

/** 👤 María José — Figma: 09 Recolección agendada + 14 Seguimiento · 1 Agendada / 2 En camino / 3 Recogida / 4 Entregada */
export default async function Page() {
  await requireUser();

  return (
    <>
      <PageHeader title="Seguimiento" backHref="/recolecciones" />
      <TodoScreen
        owner="María José"
        figma="09 Recolección agendada + 14 Seguimiento · 1 Agendada / 2 En camino / 3 Recogida / 4 Entregada"
        tasks={[
          "getPickup(id) con statusHistory",
          "Línea de tiempo de estados (PICKUP_STATUS_LABEL)",
          "Resumen: fecha, franja, dirección, operador, tarifa, +EcoPuntos",
          "Cancelar con <ConfirmDialog> si está SCHEDULED",
          "Reagendar (opcional)",
        ]}
      />
    </>
  );
}
