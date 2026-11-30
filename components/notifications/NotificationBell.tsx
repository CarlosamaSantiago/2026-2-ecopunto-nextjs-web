import Link from "next/link";
import { Bell } from "lucide-react";
import { getUnreadCount } from "@/lib/api/pickups";

/**
 * 👤 María José — campana del inicio con el punto naranja (GET /notifications/unread-count).
 * Es un Server Component async: el inicio lo envuelve en <Suspense> y mientras carga
 * muestra la campana sin punto (BellLink).
 */
export async function NotificationBell() {
  let unread = 0;
  try {
    unread = await getUnreadCount();
  } catch {
    // Si el API falla, la campana se muestra igual (sin punto): no rompemos el inicio.
  }
  return <BellLink unread={unread} />;
}

export function BellLink({ unread = 0 }: { unread?: number }) {
  return (
    <Link
      href="/notificaciones"
      aria-label={unread > 0 ? `Notificaciones (${unread} sin leer)` : "Notificaciones"}
      className="border-line relative grid size-11 place-items-center rounded-full border bg-white"
    >
      <Bell className="size-5" aria-hidden />
      {unread > 0 && (
        <span
          className="bg-oil absolute top-2 right-2.5 size-2.5 rounded-full ring-2 ring-white"
          aria-hidden
        />
      )}
    </Link>
  );
}
