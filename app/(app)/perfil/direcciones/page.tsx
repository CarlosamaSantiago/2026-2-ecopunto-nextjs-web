import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Mis direcciones" };

/** 👤 Joshua — Figma: Overlay · Hoja · Mis direcciones */
export default async function Page() {
  await requireUser();

  return (
    <>
      <PageHeader title="Mis direcciones" backHref="/perfil" />
      <TodoScreen
        owner="Joshua"
        figma="Overlay · Hoja · Mis direcciones"
        tasks={[
          "Listar getMyAddresses()",
          "Crear / editar (formulario validado con Zod) / eliminar con <ConfirmDialog>",
          "Marcar predeterminada",
          "Toasts de éxito/error con useActionToast",
        ]}
      />
    </>
  );
}
