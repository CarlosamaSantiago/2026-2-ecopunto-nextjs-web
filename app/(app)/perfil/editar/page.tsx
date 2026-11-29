import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { getMe } from "@/lib/api/auth";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Editar perfil" };

/** 👤 Santiago */
export default async function EditProfilePage() {
  await requireUser();
  const me = await getMe();

  return (
    <>
      <PageHeader title="Editar perfil" backHref="/perfil" />
      <ProfileForm fullName={me.fullName} phone={me.phone} email={me.email} />
    </>
  );
}
