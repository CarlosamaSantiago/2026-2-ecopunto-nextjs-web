"use client";

import { useEffect, useRef, useState } from "react";
import { BadgeCheck, CircleHelp, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";

/**
 * 👤 Joshua — Overlay "¿Qué significa Verificado?" (Figma: Overlays).
 * Usa <dialog> nativo como ConfirmDialog: cierra con Esc y con el botón.
 */
export function VerifiedInfo() {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-brand-700 inline-flex items-center gap-1 text-sm font-semibold underline-offset-2 hover:underline"
      >
        <CircleHelp className="size-4" aria-hidden /> ¿Qué significa Verificado?
      </button>
      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        aria-labelledby="verified-title"
        className="rounded-card backdrop:bg-ink-900/40 m-auto w-[min(92vw,24rem)] bg-white p-6 shadow-xl"
      >
        <span className="bg-brand-50 text-brand-700 grid size-12 place-items-center rounded-full">
          <ShieldCheck className="size-6" aria-hidden />
        </span>
        <h2 id="verified-title" className="mt-4 text-xl font-semibold">
          ¿Qué significa Verificado?
        </h2>
        <p className="text-ink-500 mt-2 text-sm">
          EcoPunto revisó este punto y confirmó que entrega los residuos a un operador autorizado. Así sabes
          que tus pilas, electrónicos o aceite no terminan en la basura.
        </p>
        <ul className="text-ink-700 mt-4 space-y-2 text-sm">
          {[
            "Visitamos el punto y confirmamos su dirección y horario",
            "Entrega a gestores con licencia ambiental",
            "Revisamos el sello periódicamente",
          ].map((t) => (
            <li key={t} className="flex gap-2">
              <BadgeCheck className="text-brand-600 mt-0.5 size-4 shrink-0" aria-hidden /> {t}
            </li>
          ))}
        </ul>
        <Button className="mt-6" fullWidth onClick={() => setOpen(false)}>
          Entendido
        </Button>
      </dialog>
    </>
  );
}
