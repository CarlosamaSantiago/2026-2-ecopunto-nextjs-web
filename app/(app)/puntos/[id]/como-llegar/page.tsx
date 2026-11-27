import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Cómo llegar" };

/** 👤 Joshua — Figma: 13 Cómo llegar · A/B */
export default async function Page() {
  await requireUser();

  return (
    <>
      <PageHeader title="Cómo llegar" backHref="/inicio" />
      <TodoScreen
        owner="Joshua"
        figma="13 Cómo llegar · A/B"
        tasks={[
          "Mapa con mi ubicación y el punto",
          "Botón 'Abrir en Google Maps' (https://www.google.com/maps/dir/?api=1&destination=lat,lng)",
        ]}
      />
    </>
  );
}
