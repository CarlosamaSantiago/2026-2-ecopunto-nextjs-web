import type { Metadata } from "next";
import { RewardForm } from "@/components/admin/RewardForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { requireRole } from "@/lib/session";
import { createRewardAction } from "../actions";

export const metadata: Metadata = { title: "Nuevo cupón" };

/** 👤 María José — Panel admin: crear cupón. */
export default async function Page() {
  await requireRole("admin");
  return (
    <>
      <PageHeader
        title="Nuevo cupón"
        subtitle="Aparece de una vez en el catálogo"
        backHref="/admin/recompensas"
      />
      <RewardForm action={createRewardAction} submitLabel="Crear cupón" />
    </>
  );
}
