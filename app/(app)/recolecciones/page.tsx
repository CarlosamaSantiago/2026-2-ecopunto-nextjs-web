import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Mis recolecciones" };

/** 👤 María José — Figma: (lista; no está en el Figma, usar estilo de 12 Perfil · Historial) */
export default async function Page() {
  await requireUser();

  return (
    <>
      <PageHeader title="Mis recolecciones" backHref="/perfil" />
      <TodoScreen
        owner="María José"
        figma="(lista; no está en el Figma, usar estilo de 12 Perfil · Historial)"
        tasks={[
          "getPickups({ page, status }) + <Pagination>",
          "Filtro por estado (chips)",
          "Tarjeta con fecha, franja, estado (badge) y categorías",
        ]}
      />
    </>
  );
}
