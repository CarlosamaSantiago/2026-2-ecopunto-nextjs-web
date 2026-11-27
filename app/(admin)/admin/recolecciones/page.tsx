import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Recolecciones" };

/** 👤 María José — Figma: (panel admin) */
export default async function Page() {
  await requireRole("admin");

  return (
    <>
      <PageHeader title="Recolecciones" />
      <TodoScreen
        owner="María José"
        figma="(panel admin)"
        tasks={[
          "Todas las recolecciones paginadas con filtro por estado",
          "Asignar operador (select de usuarios con rol operator) → assignPickupOperator",
        ]}
      />
    </>
  );
}
