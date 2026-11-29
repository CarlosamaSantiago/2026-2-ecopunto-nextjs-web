"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Bell, Gift, Leaf, Truck } from "lucide-react";
import { markNotificationReadAction } from "@/app/(app)/notificaciones/actions";
import { notificationHref, timeAgo } from "@/lib/notifications";
import { cn } from "@/lib/utils";
import type { AppNotification, NotificationType } from "@/types/api";

/** 👤 María José — una fila de la campanita (Figma 19). Al tocarla: se marca leída y navega. */
const ICON: Record<NotificationType, typeof Bell> = {
  PICKUP_STATUS: Truck,
  POINTS: Leaf,
  REWARD: Gift,
  SYSTEM: Bell,
};

export function NotificationItem({ notification: n, now }: { notification: AppNotification; now?: Date }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const Icon = ICON[n.type] ?? Bell;
  const href = notificationHref(n);

  const open = () =>
    startTransition(async () => {
      if (!n.isRead) {
        const res = await markNotificationReadAction(n.id);
        if (!res.ok) toast.error(res.message ?? "No pudimos marcarla como leída");
      }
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
      {!n.isRead && <span aria-hidden className="bg-oil mt-2 size-2.5 shrink-0 rounded-full" />}
    </button>
  );
}
