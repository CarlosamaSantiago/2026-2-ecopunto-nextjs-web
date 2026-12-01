import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { PickupStepTwo } from "@/components/pickups/PickupStepTwo";
import { StepProgress } from "@/components/pickups/StepProgress";
import { EmptyState } from "@/components/ui/EmptyState";
import { getCategories, getMyAddresses } from "@/lib/api/points";
import { toUserMessage } from "@/lib/api/client";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Agendar recolección" };

// paso 2 de agendar: dia, franja y direccion
export default async function Page() {
  await requireUser();

  // trae categorias y direcciones al tiempo
  let data;
  try {
    const [categories, addresses] = await Promise.all([getCategories(), getMyAddresses()]);
    data = { categories, addresses };
  } catch (error) {
    data = { error: toUserMessage(error) };
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Agendar recolección" subtitle="Elige día, franja y dirección" backHref="/agendar" />
      <StepProgress step={2} total={2} />
      {"error" in data ? (
        <EmptyState title="No pudimos cargar tus datos" description={data.error} />
      ) : (
        <PickupStepTwo categories={data.categories} addresses={data.addresses} />
      )}
    </div>
  );
}
