import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Buscar" };

/** 👤 Joshua — Figma: 15 Buscar · A/B/C */
export default async function Page() {
  await requireUser();

  return (
    <>
      <PageHeader title="Buscar" backHref="/inicio" />
      <TodoScreen
        owner="Joshua"
        figma="15 Buscar · A/B/C"
        tasks={[
          "Input de búsqueda con debounce que actualiza ?search= en la URL",
          "Resultados con getPoints({ search, category })",
          "Estado vacío y de error",
        ]}
      />
    </>
  );
}
