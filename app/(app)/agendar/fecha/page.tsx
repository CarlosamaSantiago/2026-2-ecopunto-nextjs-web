import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Agendar recolección" };

/** 👤 María José — Figma: 08 Agendar · Fecha y dirección + 08c Confirmando */
export default async function Page() {
  await requireUser();

  return (
    <>
      <PageHeader title="Agendar recolección" backHref="/agendar" />
      <TodoScreen
        owner="María José"
        figma="08 Agendar · Fecha y dirección + 08c Confirmando"
        tasks={[
          "Paso 2 de 2: días (próximos 5 hábiles), franja horaria, dirección (getMyAddresses), notas",
          "Tarifa $10.000 (formatCOP)",
          "Server Action createPickupAction → redirect a /recolecciones/[id]",
          "Estado 'Confirmando…' (useFormStatus) y reset del draft al terminar",
        ]}
      />
    </>
  );
}
