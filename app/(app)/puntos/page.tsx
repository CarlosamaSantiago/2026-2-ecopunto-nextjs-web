import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Todos los puntos" };

/** 👤 Joshua — Figma: 16 Todos los puntos */
export default async function Page() {
  await requireUser();

  return (
    <>
      <PageHeader title="Todos los puntos" backHref="/inicio" />
      <TodoScreen
        owner="Joshua"
        figma="16 Todos los puntos"
        tasks={[
          "Lista paginada con getPoints() + <Pagination>",
          "Filtro por categoría y 'solo verificados'",
          "Tarjeta de punto reutilizable (components/points/PointCard)",
        ]}
      />
    </>
  );
}
