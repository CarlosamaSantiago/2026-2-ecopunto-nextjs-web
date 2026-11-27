import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Recompensas" };

/** 👤 María José — Figma: (panel admin) */
export default async function Page() {
  await requireRole("admin");

  return (
    <>
      <PageHeader title="Recompensas" />
      <TodoScreen
        owner="María José"
        figma="(panel admin)"
        tasks={["Tabla de cupones (getRewards)", "Botón 'Nuevo cupón'"]}
      />
    </>
  );
}
