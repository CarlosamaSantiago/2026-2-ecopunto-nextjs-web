import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RewardDeleteButton } from "@/components/admin/RewardDeleteButton";
import { RewardForm } from "@/components/admin/RewardForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { getRewards } from "@/lib/api/pickups";
import { requireRole } from "@/lib/session";
import { updateRewardAction } from "../../actions";

export const metadata: Metadata = { title: "Editar cupón" };

/** 👤 María José — Panel admin: editar y eliminar un cupón. */
export default async function Page({ params }: PageProps<"/admin/recompensas/[id]/editar">) {
  await requireRole("admin");
  const { id } = await params;
  // El API no tiene GET /rewards/:id: lo buscamos en el catálogo (solo activos).
  const reward = (await getRewards()).find((r) => r.id === id);
  if (!reward) notFound();

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Editar cupón"
        subtitle={reward.title}
        backHref="/admin/recompensas"
        action={<RewardDeleteButton id={reward.id} title={reward.title} />}
      />
      <RewardForm
        key={reward.id}
        action={updateRewardAction.bind(null, reward.id)}
        reward={reward}
        submitLabel="Guardar cambios"
      />
    </div>
  );
}
