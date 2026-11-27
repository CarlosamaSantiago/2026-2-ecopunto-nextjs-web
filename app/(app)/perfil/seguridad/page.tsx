import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Seguridad" };

/** 👤 Santiago — Figma: (no está en el Figma) */
export default async function Page() {
  await requireUser();

  return (
    <>
      <PageHeader title="Seguridad" backHref="/perfil" />
      <TodoScreen
        owner="Santiago"
        figma="(no está en el Figma)"
        tasks={[
          "Activar 2FA: setupTwoFactor() → mostrar QR (<img src={qrCodeDataUrl}>)",
          "Confirmar con código → enableTwoFactor",
          "Desactivar 2FA con código",
        ]}
      />
    </>
  );
}
