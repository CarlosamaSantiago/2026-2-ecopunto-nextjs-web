import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Puntos de recolección" };

/** 👤 Joshua — Figma: (panel admin) */
export default async function Page() {
  await requireRole("admin");

  return (
    <>
      <PageHeader title="Puntos de recolección" />
      <TodoScreen
        owner="Joshua"
        figma="(panel admin)"
        tasks={[
          "Tabla paginada getPoints() con búsqueda",
          "Badge verificado / inactivo",
          "Botón 'Nuevo punto'",
        ]}
      />
    </>
  );
}
