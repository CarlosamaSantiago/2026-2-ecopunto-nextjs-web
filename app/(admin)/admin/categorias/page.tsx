import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Categorías" };

/** 👤 Santiago — Figma: (panel admin) */
export default async function Page() {
  await requireRole("admin");

  return (
    <>
      <PageHeader title="Categorías" />
      <TodoScreen
        owner="Santiago"
        figma="(panel admin)"
        tasks={["Listar getCategories()", "Crear / editar / desactivar (formulario + Zod)", "Toasts"]}
      />
    </>
  );
}
