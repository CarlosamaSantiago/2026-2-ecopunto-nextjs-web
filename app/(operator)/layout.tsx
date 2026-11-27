import { Suspense } from "react";
import { PanelShell } from "@/components/layout/PanelShell";
import { SessionLoader } from "@/components/session/SessionLoader";

const nav = [
  { href: "/operador", label: "Recolecciones asignadas" },
  { href: "/operador/entregas", label: "Registrar entrega" },
];

/** Panel del operador/reciclador. Protegido por proxy.ts + requireRole("operator", "admin"). */
export default function OperatorLayout({ children }: LayoutProps<"/">) {
  return (
    <PanelShell title="Operador" nav={nav}>
      <Suspense>
        <SessionLoader />
      </Suspense>
      {children}
    </PanelShell>
  );
}
