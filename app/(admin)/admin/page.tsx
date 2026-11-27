import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Administración" };

/** 👤 Santiago — Resumen del panel admin */
export default async function AdminHomePage() {
  const user = await requireRole("admin");

  return (
    <>
      <PageHeader
        title={`Hola, ${user.fullName.split(" ")[0]}`}
        subtitle="Panel de administración de EcoPunto"
      />
      <TodoScreen
        owner="Santiago"
        figma="(panel admin, sin Figma: usar los tokens de diseño)"
        tasks={[
          "Tarjetas con totales: usuarios, puntos (verificados / sin verificar), recolecciones por estado",
          "Accesos rápidos a cada sección",
        ]}
      />
    </>
  );
}
