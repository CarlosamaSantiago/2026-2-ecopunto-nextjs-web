"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { UserCheck, UserX } from "lucide-react";
import { updateUserStatusAction } from "@/app/(admin)/admin/actions";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

/** 👤 Santiago — Activar / desactivar cuenta (soft delete) con confirmación. */
export function UserStatusToggle({
  userId,
  isActive,
  fullName,
}: {
  userId: string;
  isActive: boolean;
  fullName: string;
}) {
  const [isPending, startTransition] = useTransition();

  const run = () =>
    startTransition(async () => {
      const result = await updateUserStatusAction(userId, !isActive);
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    });

  if (!isActive) {
    return (
      <Button variant="secondary" loading={isPending} icon={<UserCheck className="size-4" />} onClick={run}>
        Reactivar cuenta
      </Button>
    );
  }

  return (
    <ConfirmDialog
      title={`¿Desactivar a ${fullName}?`}
      description="No podrá iniciar sesión y se cerrarán sus sesiones abiertas. Puedes reactivarla cuando quieras."
      confirmLabel="Sí, desactivar"
      onConfirm={run}
      trigger={(open) => (
        <Button variant="danger" loading={isPending} icon={<UserX className="size-4" />} onClick={open}>
          Desactivar cuenta
        </Button>
      )}
    />
  );
}
