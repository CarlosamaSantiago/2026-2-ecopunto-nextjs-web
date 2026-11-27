"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "./Button";

/**
 * Confirmación para acciones destructivas (eliminar, cancelar recolección...).
 * Reemplaza window.confirm (prohibido en el taller). Usa <dialog> nativo:
 * accesible, cierra con Esc, sin librerías.
 *
 *   <ConfirmDialog
 *     trigger={(open) => <Button variant="danger" onClick={open}>Eliminar</Button>}
 *     title="¿Eliminar punto?" description="Esta acción no se puede deshacer."
 *     onConfirm={() => startTransition(() => deletePointAction(id))}
 *   />
 */
export function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel = "Sí, continuar",
  onConfirm,
}: {
  trigger: (open: () => void) => ReactNode;
  title: string;
  description?: string;
  confirmLabel?: string;
  onConfirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  // Sincroniza el estado de React con el <dialog> del navegador.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <>
      {trigger(() => setIsOpen(true))}
      <dialog
        ref={ref}
        onClose={() => setIsOpen(false)}
        className="rounded-card backdrop:bg-ink-900/40 m-auto w-[min(92vw,24rem)] bg-white p-6 shadow-xl"
        aria-labelledby="confirm-title"
      >
        <h2 id="confirm-title" className="text-xl font-semibold">
          {title}
        </h2>
        {description && <p className="text-ink-500 mt-2 text-sm">{description}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setIsOpen(false)}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              setIsOpen(false);
              onConfirm();
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </dialog>
    </>
  );
}
