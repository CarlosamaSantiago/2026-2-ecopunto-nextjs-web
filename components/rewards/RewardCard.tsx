"use client";

import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { CheckCircle2, Copy } from "lucide-react";
import { redeemRewardAction } from "@/app/(app)/recompensas/actions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { rewardAvailability } from "@/lib/rewards";
import { formatPoints } from "@/lib/utils";
import type { Reward } from "@/types/api";
import { RewardIcon } from "./RewardIcon";

// tarjeta de un cupon del catalogo con su boton de canjear
export function RewardCard({ reward, balance }: { reward: Reward; balance: number }) {
  // pending mientras se canjea
  const [pending, startTransition] = useTransition();
  // codigo del canje, cuando existe se abre la ventana de exito
  const [code, setCode] = useState<string | null>(null);
  // disponible, faltan puntos o agotado
  const availability = rewardAvailability(reward, balance);
  // "quedan 10" solo si tiene stock limitado
  const stockText = reward.stock !== null && reward.stock > 0 ? ` · Quedan ${reward.stock}` : "";

  // llama la action, si sale bien guarda el codigo y si no muestra el error
  const redeem = () =>
    startTransition(async () => {
      const res = await redeemRewardAction(reward.id);
      if (res.ok && res.values?.code) {
        setCode(res.values.code);
      } else {
        toast.error(res.message ?? "No pudimos canjear el cupón");
      }
    });

  return (
    <Card className="flex h-full items-center gap-3">
      <RewardIcon name={reward.icon} />
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold">{reward.title}</h3>
        <p className="text-ink-500 text-xs">
          {reward.partner ?? "EcoPunto"}
          {stockText}
        </p>
        <p className="text-brand-700 mt-1 text-sm font-bold">{formatPoints(reward.cost)} EcoPuntos</p>
      </div>

      {/* si puede canjear pide confirmacion, si no muestra el boton apagado */}
      {availability.state === "available" ? (
        <ConfirmDialog
          title={`¿Canjear "${reward.title}"?`}
          description={`Se descontarán ${formatPoints(reward.cost)} EcoPuntos de tu saldo.`}
          confirmLabel="Sí, canjear"
          onConfirm={redeem}
          trigger={(open) => (
            <Button size="sm" loading={pending} onClick={open} aria-label={`Canjear ${reward.title}`}>
              Canjear
            </Button>
          )}
        />
      ) : (
        <Button size="sm" variant="secondary" disabled aria-label={`${reward.title}: no disponible`}>
          {availability.state === "soldout" ? "Agotado" : `Faltan ${formatPoints(availability.missing)}`}
        </Button>
      )}

      {/* ventana con el codigo despues de canjear */}
      {code && <RedeemSuccess title={reward.title} code={code} onClose={() => setCode(null)} />}
    </Card>
  );
}

// ventana de canje exitoso con el codigo para mostrar en el comercio
function RedeemSuccess({ title, code, onClose }: { title: string; code: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  // copia el codigo al portapapeles
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success("Código copiado");
    } catch {
      toast.error("No pudimos copiar el código");
    }
  };

  return (
    <dialog
      ref={(el) => {
        ref.current = el;
        // se abre sola al aparecer
        if (el && !el.open) el.showModal();
      }}
      onClose={onClose}
      aria-labelledby="redeem-title"
      className="rounded-card backdrop:bg-ink-900/40 m-auto w-[min(92vw,24rem)] bg-white p-6 text-center shadow-xl"
    >
      <CheckCircle2 className="text-brand-700 mx-auto size-14" aria-hidden />
      <h2 id="redeem-title" className="mt-3 text-2xl font-bold">
        ¡Canje exitoso!
      </h2>
      <p className="text-ink-500 mt-1 text-sm">{title}</p>
      <p className="bg-sand mt-4 rounded-xl px-4 py-3 font-mono text-xl font-bold tracking-widest">{code}</p>
      <p className="text-ink-500 mt-2 text-xs">Muestra este código en el comercio aliado.</p>
      <div className="mt-6 flex flex-col gap-2">
        <Button variant="secondary" icon={<Copy className="size-4" aria-hidden />} onClick={copy}>
          Copiar código
        </Button>
        <Button onClick={() => ref.current?.close()}>Listo</Button>
      </div>
    </dialog>
  );
}
