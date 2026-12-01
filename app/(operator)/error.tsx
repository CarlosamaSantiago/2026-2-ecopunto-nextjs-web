"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

/** Error de una página (ej. el backend está caído). Nunca pantalla en blanco. */
export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <EmptyState
      title="Algo salió mal"
      description={
        // En producción Next oculta el mensaje real de los errores del servidor:
        // mostramos un texto amable y el código (digest) para buscarlo en los logs.
        process.env.NODE_ENV === "development"
          ? error.message
          : `No pudimos cargar esta pantalla. Intenta de nuevo en un momento.${error.digest ? ` (código ${error.digest})` : ""}`
      }
      action={
        <Button variant="secondary" icon={<RotateCcw className="size-4" />} onClick={reset}>
          Reintentar
        </Button>
      }
    />
  );
}
