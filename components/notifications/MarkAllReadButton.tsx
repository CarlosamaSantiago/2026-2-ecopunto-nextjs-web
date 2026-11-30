"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { CheckCheck } from "lucide-react";
import { markAllNotificationsReadAction } from "@/app/(app)/notificaciones/actions";
import { Button } from "@/components/ui/Button";

/** 👤 María José — "Marcar todas como leídas" (PATCH /notifications/read-all). */
export function MarkAllReadButton() {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="ghost"
      size="sm"
      loading={pending}
      icon={<CheckCheck className="size-4" aria-hidden />}
      onClick={() =>
        startTransition(async () => {
          const res = await markAllNotificationsReadAction();
          if (res.ok) toast.success(res.message);
          else toast.error(res.message ?? "No pudimos marcarlas como leídas");
        })
      }
    >
      Marcar todas como leídas
    </Button>
  );
}
