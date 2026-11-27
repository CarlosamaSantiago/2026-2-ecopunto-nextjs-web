import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Editar perfil" };

/** 👤 Santiago — Figma: (no está en el Figma) */
export default async function Page() {
  await requireUser();

  return (
    <>
      <PageHeader title="Editar perfil" backHref="/perfil" />
      <TodoScreen
        owner="Santiago"
        figma="(no está en el Figma)"
        tasks={[
          "Formulario nombre y teléfono (Zod) → updateProfile",
          "Toast de éxito y revalidatePath('/perfil')",
        ]}
      />
    </>
  );
}
