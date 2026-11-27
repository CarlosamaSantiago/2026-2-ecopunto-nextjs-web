import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Nuevo cupón" };

/** 👤 María José — Figma: (panel admin) */
export default async function Page() {
  await requireRole("admin");

  return (
    <>
      <PageHeader title="Nuevo cupón" backHref="/admin/recompensas" />
      <TodoScreen
        owner="María José"
        figma="(panel admin)"
        tasks={["Formulario con Zod: título, costo, aliado, stock → createReward"]}
      />
    </>
  );
}
