import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { AddressManager } from "@/components/profile/AddressManager";
import { EmptyState } from "@/components/ui/EmptyState";
import { getMyAddresses } from "@/lib/api/points";
import { toUserMessage } from "@/lib/api/client";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Mis direcciones" };

/** 👤 Joshua — Figma: Overlay · Hoja · Mis direcciones */
export default async function Page() {
  await requireUser();

  let addresses;
  try {
    addresses = await getMyAddresses();
  } catch (error) {
    return (
      <>
        <PageHeader title="Mis direcciones" backHref="/perfil" />
        <EmptyState title="No pudimos cargar tus direcciones" description={toUserMessage(error)} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Mis direcciones"
        subtitle="A dónde llega el reciclador cuando agendas una recolección"
        backHref="/perfil"
      />
      <AddressManager addresses={addresses} />
    </>
  );
}
