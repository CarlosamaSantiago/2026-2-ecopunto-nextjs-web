import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Editar punto" };

/** 👤 Joshua — Figma: (panel admin) */
export default async function Page() {
  await requireRole("admin");

  return (
    <>
      <PageHeader title="Editar punto" backHref="/admin/puntos" />
      <TodoScreen
        owner="Joshua"
        figma="(panel admin)"
        tasks={[
          "Mismo formulario precargado → updatePoint",
          "Toggle de sello verificado → setPointVerified",
          "Eliminar con <ConfirmDialog> → deletePoint",
        ]}
      />
    </>
  );
}
