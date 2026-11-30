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

/** 👤 María José — Figma: 05 Agendar · Pilas / 06 Electrónicos / 07 Aceite (paso 1 de 2) */
export default async function Page() {
  const user = await requireUser();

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

  // Autorización: el backend solo deja agendar a ciudadanos (POST /pickups → @Auth(citizen)).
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

  let categories;
  try {
    categories = (await getCategories()).filter((c) => c.isActive);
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
