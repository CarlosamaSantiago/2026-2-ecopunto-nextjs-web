import { cn } from "@/lib/utils";

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Cargando"
      className={cn(
        "inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent",
        className,
      )}
    />
  );
}

/** Bloque gris animado para estados de carga (loading.tsx, Suspense fallback). */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("rounded-card bg-sand animate-pulse", className)} />;
}
