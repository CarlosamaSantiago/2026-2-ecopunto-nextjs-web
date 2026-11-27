import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Usuarios" };

/** 👤 Santiago — Figma: (panel admin) */
export default async function Page() {
  await requireRole("admin");

  return (
    <>
      <PageHeader title="Usuarios" />
      <TodoScreen
        owner="Santiago"
        figma="(panel admin)"
        tasks={[
          "Tabla paginada getUsers({ page, role, search })",
          "Filtro por rol + búsqueda",
          "Badge activo/inactivo",
          "Link a detalle",
        ]}
      />
    </>
  );
}
