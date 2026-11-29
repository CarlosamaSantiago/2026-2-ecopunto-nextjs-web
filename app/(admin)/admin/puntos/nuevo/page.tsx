import type { Metadata } from "next";
import { PointForm } from "@/components/admin/PointForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { getCategories } from "@/lib/api/points";
import { requireRole } from "@/lib/session";
import { createPointAction } from "../actions";

export const metadata: Metadata = { title: "Nuevo punto" };

/** 👤 Joshua — Panel admin: crear punto. */
export default async function Page() {
  await requireRole("admin");
  const categories = await getCategories();

  return (
    <>
      <PageHeader title="Nuevo punto" subtitle="Nace sin sello de verificado" backHref="/admin/puntos" />
      <PointForm action={createPointAction} categories={categories} submitLabel="Crear punto" />
    </>
  );
}
