import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TwoFactorSettings } from "@/components/profile/TwoFactorSettings";
import { getMe } from "@/lib/api/auth";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Seguridad" };

/** 👤 Santiago — activar / desactivar la verificación en dos pasos (2FA). */
export default async function SecurityPage() {
  await requireUser();
  const me = await getMe();

  return (
    <>
      <PageHeader title="Seguridad" subtitle="Protege tu cuenta y tus EcoPuntos" backHref="/perfil" />
      <TwoFactorSettings enabled={me.twoFactorEnabled} />
    </>
  );
}
