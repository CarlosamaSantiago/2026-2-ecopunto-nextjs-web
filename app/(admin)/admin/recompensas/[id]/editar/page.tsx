import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Editar cupón" };

/** 👤 María José — Figma: (panel admin) */
export default async function Page() {
  await requireRole("admin");

  return (
    <>
      <PageHeader title="Editar cupón" backHref="/admin/recompensas" />
      <TodoScreen
        owner="María José"
        figma="(panel admin)"
        tasks={["Formulario precargado → updateReward", "Desactivar con <ConfirmDialog>"]}
      />
    </>
  );
}
