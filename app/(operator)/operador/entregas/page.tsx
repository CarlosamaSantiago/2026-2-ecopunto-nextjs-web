import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { DropOffForm } from "@/components/operator/DropOffForm";
import { EmptyState } from "@/components/ui/EmptyState";
import { getPoints } from "@/lib/api/points";
import { toUserMessage } from "@/lib/api/client";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Registrar entrega en punto" };

/** 👤 Joshua — Panel operador: registrar la entrega de un ciudadano (da EcoPuntos). */
export default async function Page() {
  await requireRole("operator", "admin");

  let points;
  try {
    points = (await getPoints({ limit: 100 })).data;
  } catch (error) {
    return (
      <>
        <PageHeader title="Registrar entrega en punto" backHref="/operador" />
        <EmptyState title="No pudimos cargar los puntos" description={toUserMessage(error)} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Registrar entrega en punto"
        subtitle="El ciudadano gana EcoPuntos según lo que entregó"
        backHref="/operador"
      />
      <DropOffForm points={points} />
    </>
  );
}
