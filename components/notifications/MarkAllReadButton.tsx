"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { CheckCheck } from "lucide-react";
import { markAllNotificationsReadAction } from "@/app/(app)/notificaciones/actions";
import { Button } from "@/components/ui/Button";

// boton "marcar todas como leidas"
export function MarkAllReadButton() {
  const [pending, startTransition] = useTransition();

  // llama la action y muestra el toast
  const markAll = () =>
    startTransition(async () => {
      const res = await markAllNotificationsReadAction();
      if (res.ok) {
        toast.success(res.message);
      } else {
        toast.error(res.message ?? "No pudimos marcarlas como leídas");
      }
    });

  return (
    <Button
      variant="ghost"
      size="sm"
      loading={pending}
      icon={<CheckCheck className="size-4" aria-hidden />}
      onClick={markAll}
    >
      Marcar todas como leídas
    </Button>
  );
}
