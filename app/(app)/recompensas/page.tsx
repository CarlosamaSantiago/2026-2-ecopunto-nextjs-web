import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Mis recompensas" };

/** 👤 María José — Figma: 10 Recompensas + 11 Overlay · Canje exitoso */
export default async function Page() {
  await requireUser();

  return (
    <>
      <PageHeader title="Mis recompensas" />
      <TodoScreen
        owner="María José"
        figma="10 Recompensas + 11 Overlay · Canje exitoso"
        tasks={[
          "Header verde con EcoPuntos, nivel y barra de progreso (getRewardsSummary)",
          "'Tu impacto': pilas, litros de aceite, electrónicos, agua protegida",
          "Catálogo (getRewards) con botón Canjear / 'Faltan N'",
          "Canjear → Server Action → overlay de canje exitoso con el código",
        ]}
      />
    </>
  );
}
