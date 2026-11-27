import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-md place-items-center px-6">
      <EmptyState
        title="Esta página no existe"
        description="Puede que el enlace esté mal escrito o que el punto ya no esté disponible."
        action={<ButtonLink href="/inicio">Ir al inicio</ButtonLink>}
      />
    </main>
  );
}
