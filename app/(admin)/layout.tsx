import { Suspense } from "react";
import { PanelShell } from "@/components/layout/PanelShell";
import { SessionLoader } from "@/components/session/SessionLoader";

const nav = [
  { href: "/admin", label: "Resumen" },
  { href: "/admin/usuarios", label: "Usuarios" },
  { href: "/admin/puntos", label: "Puntos" },
  { href: "/admin/categorias", label: "Categorías" },
  { href: "/admin/recolecciones", label: "Recolecciones" },
  { href: "/admin/recompensas", label: "Recompensas" },
];

/** Panel admin. Protegido por proxy.ts + requireRole("admin") en cada página. */
export default function AdminLayout({ children }: LayoutProps<"/">) {
  return (
    <PanelShell title="Administración" nav={nav}>
      <Suspense>
        <SessionLoader />
      </Suspense>
      {children}
    </PanelShell>
  );
}
