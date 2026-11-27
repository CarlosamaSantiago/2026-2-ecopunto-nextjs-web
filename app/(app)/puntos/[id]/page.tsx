import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Detalle del punto" };

/** 👤 Joshua — Figma: 04 Detalle · EcoAcopio San Fernando + Overlay ¿Qué significa Verificado? + Hoja pin */
export default async function Page() {
  await requireUser();

  return (
    <>
      <PageHeader title="Detalle del punto" backHref="/inicio" />
      <TodoScreen
        owner="Joshua"
        figma="04 Detalle · EcoAcopio San Fernando + Overlay ¿Qué significa Verificado? + Hoja pin"
        tasks={[
          "getPoint(id) + notFound() si no existe",
          "Mapa pequeño con el pin, <VerifiedBadge>, horario y 'Abierto ahora'",
          "Qué recibe (chips) + instrucciones de entrega de la categoría",
          "Botones: 'Agendar recolección a domicilio' (/agendar) y 'Cómo llegar'",
          "Hoja/overlay '¿Qué significa Verificado?'",
        ]}
      />
    </>
  );
}
