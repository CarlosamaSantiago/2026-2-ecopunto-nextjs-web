"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { BadgeCheck, ShieldOff, Trash2 } from "lucide-react";
import { deletePointAction, setPointVerifiedAction } from "@/app/(admin)/admin/puntos/actions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { FormState } from "@/lib/form-state";

/** 👤 Joshua — sello de verificado y eliminar (soft delete) en "Editar punto". */
export function PointAdminActions({
  id,
  name,
  isVerified,
}: {
  id: string;
  name: string;
  isVerified: boolean;
}) {
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<FormState>) =>
    startTransition(async () => {
      const res = await action();
      // deletePointAction redirige: solo llega aquí si hubo error
      if (res?.ok) toast.success(res.message);
      else if (res?.message) toast.error(res.message);
    });

  return (
    <Card className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h2 className="font-semibold">Sello “Operador verificado”</h2>
        <p className="text-ink-500 text-sm">
          {isVerified
            ? "Este punto aparece primero en el recomendador."
            : "Sin sello: aparece después de los verificados."}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant={isVerified ? "secondary" : "primary"}
          loading={pending}
          icon={
            isVerified ? (
              <ShieldOff className="size-4" aria-hidden />
            ) : (
              <BadgeCheck className="size-4" aria-hidden />
            )
          }
          onClick={() => run(() => setPointVerifiedAction(id, !isVerified))}
        >
          {isVerified ? "Quitar sello" : "Dar sello"}
        </Button>
        <ConfirmDialog
          title={`¿Eliminar "${name}"?`}
          description="El punto deja de aparecer en la app. Las entregas registradas se conservan."
          confirmLabel="Sí, eliminar"
          onConfirm={() => run(() => deletePointAction(id))}
          trigger={(open) => (
            <Button
              variant="danger"
              icon={<Trash2 className="size-4" aria-hidden />}
              onClick={open}
              disabled={pending}
            >
              Eliminar
            </Button>
          )}
        />
      </div>
    </Card>
  );
}
