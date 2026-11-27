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
      description={error.message || "No pudimos cargar esta pantalla."}
      action={
        <Button variant="secondary" icon={<RotateCcw className="size-4" />} onClick={reset}>
          Reintentar
        </Button>
      }
    />
  );
}
