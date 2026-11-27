import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Recolecciones asignadas" };

/** 👤 María José — Figma: (panel operador) */
export default async function Page() {
  await requireRole("operator", "admin");

  return (
    <>
      <PageHeader title="Recolecciones asignadas" />
      <TodoScreen
        owner="María José"
        figma="(panel operador)"
        tasks={[
          "getPickups() (el backend devuelve solo las asignadas)",
          "Botón para avanzar al siguiente estado → updatePickupStatus",
          "<ConfirmDialog> antes de marcar Entregada (da EcoPuntos)",
        ]}
      />
    </>
  );
}
