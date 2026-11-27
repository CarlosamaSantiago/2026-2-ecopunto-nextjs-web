import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Notificaciones" };

/** 👤 María José — Figma: 19 Notificaciones */
export default async function Page() {
  await requireUser();

  return (
    <>
      <PageHeader title="Notificaciones" backHref="/inicio" />
      <TodoScreen
        owner="María José"
        figma="19 Notificaciones"
        tasks={[
          "getNotifications() paginado",
          "Marcar como leída / todas leídas (Server Actions)",
          "Link a la recolección si data.pickupId",
          "Campana con punto naranja en /inicio (getUnreadCount)",
        ]}
      />
    </>
  );
}
