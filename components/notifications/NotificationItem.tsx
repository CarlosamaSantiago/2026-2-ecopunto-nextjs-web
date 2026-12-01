"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Bell, Gift, Leaf, Truck } from "lucide-react";
import { markNotificationReadAction } from "@/app/(app)/notificaciones/actions";
import { notificationHref, timeAgo } from "@/lib/notifications";
import { cn } from "@/lib/utils";
import type { AppNotification, NotificationType } from "@/types/api";

// icono segun el tipo de notificacion
const ICON: Record<NotificationType, typeof Bell> = {
  PICKUP_STATUS: Truck,
  POINTS: Leaf,
  REWARD: Gift,
  SYSTEM: Bell,
};

// una notificacion: al tocarla se marca leida y va a su pantalla
export function NotificationItem({ notification: n, now }: { notification: AppNotification; now?: Date }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const Icon = ICON[n.type] ?? Bell;
  // a donde lleva
  const href = notificationHref(n);

  const open = () =>
    startTransition(async () => {
      // si no estaba leida la marca
      if (!n.isRead) {
        const res = await markNotificationReadAction(n.id);
        if (!res.ok) toast.error(res.message ?? "No pudimos marcarla como leída");
      }
      // y navega si tiene a donde ir
      if (href) router.push(href);
    });

  return (
    <button
      type="button"
      onClick={open}
      disabled={pending}
      aria-label={`${n.isRead ? "" : "Sin leer: "}${n.title}`}
      className={cn(
        "rounded-card flex w-full items-start gap-3 border p-4 text-left transition-colors",
        n.isRead ? "border-line bg-white" : "border-brand-200 bg-brand-50",
        pending && "opacity-60",
      )}
    >
      <span className="text-brand-700 grid size-10 shrink-0 place-items-center rounded-full bg-white">
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{n.title}</span>
        <span className="text-ink-700 block text-sm">{n.body}</span>
        <span className="text-ink-500 mt-1 block text-xs">{timeAgo(n.createdAt, now)}</span>
      </span>
      {/* punto naranja si no esta leida */}
      {!n.isRead && <span aria-hidden className="bg-oil mt-2 size-2.5 shrink-0 rounded-full" />}
    </button>
  );
}
