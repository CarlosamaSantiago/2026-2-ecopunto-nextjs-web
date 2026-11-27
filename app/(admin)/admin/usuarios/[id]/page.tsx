import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Detalle de usuario" };

/** 👤 Santiago — Figma: (panel admin) */
export default async function Page() {
  await requireRole("admin");

  return (
    <>
      <PageHeader title="Detalle de usuario" backHref="/admin/usuarios" />
      <TodoScreen
        owner="Santiago"
        figma="(panel admin)"
        tasks={[
          "getUser(id)",
          "Asignar roles (checkboxes) → updateUserRoles",
          "Activar/desactivar con <ConfirmDialog>",
        ]}
      />
    </>
  );
}
