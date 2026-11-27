import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Agendar recolección" };

/** 👤 María José — Figma: 05 Agendar · Pilas / 06 Electrónicos / 07 Aceite (paso 1 de 2) */
export default async function Page() {
  await requireUser();

  return (
    <>
      <PageHeader title="Agendar recolección" />
      <TodoScreen
        owner="María José"
        figma="05 Agendar · Pilas / 06 Electrónicos / 07 Aceite (paso 1 de 2)"
        tasks={[
          "Barra de progreso 'Paso 1 de 2'",
          "Tarjetas seleccionables por categoría (getCategories) → usePickupDraftStore.toggleCategory",
          "Cantidad aproximada: 1 bolsa / 2-3 / Más de 3 → setQuantity",
          "Banner '+50 EcoPuntos' (suma de pointsReward)",
          "Continuar deshabilitado si !isStepOneValid() → /agendar/fecha",
        ]}
      />
    </>
  );
}
