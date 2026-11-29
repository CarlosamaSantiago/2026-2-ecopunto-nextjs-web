"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { deleteRewardAction } from "@/app/(admin)/admin/recompensas/actions";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

/** 👤 María José — eliminar cupón (soft delete) con <ConfirmDialog>, nunca window.confirm. */
export function RewardDeleteButton({ id, title }: { id: string; title: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <ConfirmDialog
      title={`¿Eliminar "${title}"?`}
      description="Deja de aparecer en el catálogo. Los canjes que ya se hicieron se conservan."
      confirmLabel="Sí, eliminar"
      onConfirm={() =>
        startTransition(async () => {
          // Si sale bien la acción redirige; aquí solo llega si hubo error.
          const res = await deleteRewardAction(id);
          if (res?.message) toast.error(res.message);
        })
      }
      trigger={(open) => (
        <Button
          variant="danger"
          size="sm"
          loading={pending}
          icon={<Trash2 className="size-4" aria-hidden />}
          onClick={open}
          aria-label={`Eliminar ${title}`}
        >
          Eliminar
        </Button>
      )}
    />
  );
}
