import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Registrar entrega en punto" };

/** 👤 Joshua — Figma: (panel operador) */
export default async function Page() {
  await requireRole("operator", "admin");

  return (
    <>
      <PageHeader title="Registrar entrega en punto" backHref="/operador" />
      <TodoScreen
        owner="Joshua"
        figma="(panel operador)"
        tasks={[
          "Formulario: correo del ciudadano, categoría, cantidad → registerDropOff",
          "Toast con los EcoPuntos otorgados",
        ]}
      />
    </>
  );
}
