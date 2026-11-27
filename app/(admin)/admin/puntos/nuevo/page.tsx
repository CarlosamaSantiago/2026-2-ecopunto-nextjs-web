import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Nuevo punto" };

/** 👤 Joshua — Figma: (panel admin) */
export default async function Page() {
  await requireRole("admin");

  return (
    <>
      <PageHeader title="Nuevo punto" backHref="/admin/puntos" />
      <TodoScreen
        owner="Joshua"
        figma="(panel admin)"
        tasks={[
          "Formulario con Zod: nombre, dirección, barrio, lat/lng (o clic en el mapa), categorías, horario",
          "createPoint → redirect a la lista + toast",
        ]}
      />
    </>
  );
}
