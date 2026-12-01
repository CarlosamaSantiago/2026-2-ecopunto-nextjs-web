import type { Metadata } from "next";
import Link from "next/link";
import { History } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PickupStepOne } from "@/components/pickups/PickupStepOne";
import { StepProgress } from "@/components/pickups/StepProgress";
import { EmptyState } from "@/components/ui/EmptyState";
import { getCategories } from "@/lib/api/points";
import { toUserMessage } from "@/lib/api/client";
import { hasRole } from "@/lib/jwt";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Agendar recolección" };

// paso 1 de agendar: que vas a entregar y cuanto
export default async function Page() {
  // si no hay sesion manda al login
  const user = await requireUser();

  // titulo con enlace a mis recolecciones

  const header = (
    <PageHeader
      title="Agendar recolección"
      subtitle="Pasamos por tu casa por $10.000"
      action={
        <Link
          href="/recolecciones"
          className="text-brand-700 flex items-center gap-1 pt-1 text-sm font-semibold"
        >
          <History className="size-4" aria-hidden /> Mis recolecciones
        </Link>
      }
    />
  );

  // solo los ciudadanos agendan, a admin y operador se les muestra un aviso
  if (!hasRole(user, "citizen")) {
    return (
      <>
        {header}
        <EmptyState
          title="Solo los ciudadanos agendan recolecciones"
          description="Tu cuenta es de operador o administrador. Usa tu panel para gestionarlas."
        />
      </>
    );
  }

  // trae las categorias activas (pilas, electronicos, aceite)
  let categories;
  try {
    const all = await getCategories();
    categories = all.filter((c) => c.isActive);
  } catch (error) {
    return (
      <>
        {header}
        <EmptyState title="No pudimos cargar las categorías" description={toUserMessage(error)} />
      </>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {header}
      <StepProgress step={1} total={2} />
      <PickupStepOne categories={categories} />
    </div>
  );
}
