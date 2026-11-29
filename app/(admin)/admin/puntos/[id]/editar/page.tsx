import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { PointAdminActions } from "@/components/admin/PointAdminActions";
import { PointForm } from "@/components/admin/PointForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { getCategories, getPoint } from "@/lib/api/points";
import { orNotFound } from "@/lib/api/not-found";
import { requireRole } from "@/lib/session";
import { updatePointAction } from "../../actions";

export const metadata: Metadata = { title: "Editar punto" };

/** 👤 Joshua — Panel admin: editar, sello de verificado y eliminar. */
export default async function Page({ params }: PageProps<"/admin/puntos/[id]/editar">) {
  await requireRole("admin");
  const { id } = await params;
  const [point, categories] = await Promise.all([orNotFound(getPoint(id)), getCategories()]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Editar punto"
        subtitle={point.name}
        backHref="/admin/puntos"
        action={
          <Link
            href={`/puntos/${point.id}`}
            className="text-brand-700 inline-flex items-center gap-1 text-sm font-semibold"
          >
            <ExternalLink className="size-4" aria-hidden /> Ver en la app
          </Link>
        }
      />
      <PointAdminActions id={point.id} name={point.name} isVerified={point.isVerified} />
      <PointForm
        key={point.id}
        action={updatePointAction.bind(null, point.id)}
        categories={categories}
        point={point}
        submitLabel="Guardar cambios"
      />
    </div>
  );
}
