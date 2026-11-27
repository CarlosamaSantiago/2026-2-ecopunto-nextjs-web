import { Skeleton } from "@/components/ui/Spinner";

/** Se muestra mientras carga cualquier página de la app (streaming). */
export default function Loading() {
  return (
    <div className="flex flex-col gap-4" aria-busy>
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-48" />
      <Skeleton className="h-20" />
      <Skeleton className="h-20" />
    </div>
  );
}
