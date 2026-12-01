import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { CategoryRow } from "@/components/admin/CategoryRow";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ApiError } from "@/lib/api/client";
import { getCategories } from "@/lib/api/points";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Categorías" };

/** 👤 Santiago — CRUD de tipos de residuo (pilas, electrónicos, aceite…). */
export default async function CategoriesPage() {
  await requireRole("admin");

  let categories;
  try {
    categories = await getCategories();
  } catch (error) {
    // 501: el módulo de categorías del API aún no está implementado en ese despliegue.
    if (error instanceof ApiError && error.status === 501) {
      return (
        <>
          <PageHeader title="Categorías" subtitle="Tipos de residuo que recibe EcoPunto" />
          <EmptyState
            title="Sección no disponible todavía"
            description="El servidor aún no tiene habilitada la gestión de categorías. Vuelve a intentarlo más tarde."
          />
        </>
      );
    }
    throw error;
  }

  return (
    <>
      <PageHeader
        title="Categorías"
        subtitle="Tipos de residuo que recibe EcoPunto y los EcoPuntos que dan"
      />

      <details className="group mb-6">
        <summary className="bg-brand-700 hover:bg-brand-800 inline-flex cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-2.5 font-semibold text-white">
          <Plus className="size-4 transition-transform group-open:rotate-45" aria-hidden />
          Nueva categoría
        </summary>
        <Card className="mt-3">
          <CategoryForm />
        </Card>
      </details>

      {categories.length === 0 ? (
        <EmptyState title="No hay categorías activas" description="Crea la primera con el botón de arriba." />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {categories.map((c) => (
            <CategoryRow key={c.id} category={c} />
          ))}
        </ul>
      )}
    </>
  );
}
