import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { MarkAllReadButton } from "@/components/notifications/MarkAllReadButton";
import { NotificationItem } from "@/components/notifications/NotificationItem";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { getNotifications, getUnreadCount } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import { parsePage } from "@/lib/points";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Notificaciones" };

// lista de notificaciones paginada
export default async function Page({ searchParams }: PageProps<"/notificaciones">) {
  await requireUser();
  const page = parsePage((await searchParams).page);

  // pide la pagina y cuantas hay sin leer al mismo tiempo
  let data;
  try {
    const [result, unread] = await Promise.all([getNotifications({ page, limit: 10 }), getUnreadCount()]);
    data = { result, unread };
  } catch (error) {
    return (
      <>
        <PageHeader title="Notificaciones" backHref="/inicio" />
        <EmptyState title="No pudimos cargar tus notificaciones" description={toUserMessage(error)} />
      </>
    );
  }
  const { result, unread } = data;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Notificaciones"
        subtitle={unread > 0 ? `${unread} sin leer` : "Estás al día"}
        backHref="/inicio"
      />
      {/* el boton solo sale si hay sin leer */}
      {unread > 0 && (
        <div className="-mt-2 flex justify-end">
          <MarkAllReadButton />
        </div>
      )}

      {result.data.length === 0 ? (
        <EmptyState
          title="No tienes notificaciones"
          description="Aquí te avisamos cuando tu reciclador vaya en camino o ganes EcoPuntos."
        />
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {result.data.map((n) => (
              <li key={n.id}>
                <NotificationItem notification={n} />
              </li>
            ))}
          </ul>
          <Pagination meta={result.meta} basePath="/notificaciones" />
        </>
      )}
    </div>
  );
}
