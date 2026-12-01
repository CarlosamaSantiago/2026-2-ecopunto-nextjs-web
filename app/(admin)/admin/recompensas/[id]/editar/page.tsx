import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RewardDeleteButton } from "@/components/admin/RewardDeleteButton";
import { RewardForm } from "@/components/admin/RewardForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { getRewards } from "@/lib/api/pickups";
import { requireRole } from "@/lib/session";
import { updateRewardAction } from "../../actions";

export const metadata: Metadata = { title: "Editar cupón" };

// admin: editar o eliminar un cupon
export default async function Page({ params }: PageProps<"/admin/recompensas/[id]/editar">) {
  await requireRole("admin");
  const { id } = await params;

  // el api no tiene get por id, entonces se busca en el catalogo
  const rewards = await getRewards();
  const reward = rewards.find((r) => r.id === id);
  // si no existe muestra 404
  if (!reward) notFound();

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Editar cupón"
        subtitle={reward.title}
        backHref="/admin/recompensas"
        action={<RewardDeleteButton id={reward.id} title={reward.title} />}
      />
      {/* mismo formulario de crear pero con los datos del cupon */}
      <RewardForm
        key={reward.id}
        action={updateRewardAction.bind(null, reward.id)}
        reward={reward}
        submitLabel="Guardar cambios"
      />
    </div>
  );
}
