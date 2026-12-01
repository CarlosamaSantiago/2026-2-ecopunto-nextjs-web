import Link from "next/link";
import { Bell } from "lucide-react";
import { getUnreadCount } from "@/lib/api/pickups";

// campanita del inicio, pide cuantas hay sin leer
export async function NotificationBell() {
  let unread = 0;
  try {
    unread = await getUnreadCount();
  } catch {
    // si falla el api se muestra la campana sin punto
  }
  return <BellLink unread={unread} />;
}

// la campana con el punto naranja si hay sin leer
export function BellLink({ unread = 0 }: { unread?: number }) {
  const label = unread > 0 ? `Notificaciones (${unread} sin leer)` : "Notificaciones";
  return (
    <Link
      href="/notificaciones"
      aria-label={label}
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
