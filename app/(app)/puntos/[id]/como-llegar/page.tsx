import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { DirectionsView } from "@/components/points/DirectionsView";
import { getPoint } from "@/lib/api/points";
import { orNotFound } from "@/lib/api/not-found";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Cómo llegar" };

/** 👤 Joshua — Figma: 13 Cómo llegar · A/B */
export default async function Page({ params }: PageProps<"/puntos/[id]/como-llegar">) {
  await requireUser();
  const { id } = await params;
  const point = await orNotFound(getPoint(id));

  return (
    <>
      <PageHeader
        title="Cómo llegar"
        subtitle={`${point.name} · ${point.address}`}
        backHref={`/puntos/${point.id}`}
      />
      <DirectionsView point={point} />
    </>
  );
}
