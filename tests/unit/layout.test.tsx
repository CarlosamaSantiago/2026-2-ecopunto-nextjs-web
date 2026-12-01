import { render, screen } from "@testing-library/react";
import { AdminSearch } from "@/components/admin/AdminSearch";
import { BottomNav } from "@/components/layout/BottomNav";
import { BrandMark, BrandName } from "@/components/layout/Brand";
import { PageHeader } from "@/components/layout/PageHeader";
import { PanelShell } from "@/components/layout/PanelShell";
import { TodoScreen } from "@/components/layout/TodoScreen";
import { BellLink, NotificationBell } from "@/components/notifications/NotificationBell";
import { PickupDetail } from "@/components/pickups/PickupDetail";
import { ImpactGrid } from "@/components/rewards/ImpactGrid";
import { SessionLoader } from "@/components/session/SessionLoader";
import { SessionSync } from "@/components/session/SessionSync";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton, Spinner } from "@/components/ui/Spinner";
import { useSessionStore } from "@/store/session.store";
import type { Role } from "@/types/api";
import { pickup } from "./fixtures";

// pruebas de la navegación, el layout y las piezas que solo pintan datos

const m = vi.hoisted(() => ({
  pathname: "/inicio",
  getUnreadCount: vi.fn(),
  getSessionUser: vi.fn(),
}));

vi.mock("next/navigation", () => ({ usePathname: () => m.pathname }));
vi.mock("@/lib/api/pickups", () => ({ getUnreadCount: m.getUnreadCount }));
vi.mock("@/lib/session", () => ({ getSessionUser: m.getSessionUser }));
vi.mock("@/app/(app)/recolecciones/actions", () => ({
  cancelPickupAction: vi.fn(),
  reschedulePickupAction: vi.fn(),
}));

const login = (roles: Role[]) =>
  useSessionStore.setState({ user: { id: "1", email: "a@a.co", fullName: "Ana", roles } });

describe("BottomNav", () => {
  it("ciudadano: ve Agendar y la pestaña actual queda marcada", () => {
    login(["citizen"]);
    m.pathname = "/recompensas/historial";
    render(<BottomNav />);
    expect(screen.getByRole("link", { name: /agendar/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /recompensas/i })).toHaveAttribute("aria-current", "page");
    expect(screen.queryByRole("link", { name: /panel/i })).not.toBeInTheDocument();
  });

  it("admin y operador: sin Agendar y con acceso a su panel", () => {
    login(["admin"]);
    const { unmount } = render(<BottomNav />);
    expect(screen.queryByRole("link", { name: /agendar/i })).not.toBeInTheDocument();
    expect(screen.getAllByRole("link").some((a) => a.getAttribute("href") === "/admin")).toBe(true);
    unmount();

    login(["operator"]);
    render(<BottomNav />);
    expect(screen.getAllByRole("link").some((a) => a.getAttribute("href") === "/operador")).toBe(true);
  });
});

describe("piezas del layout", () => {
  it("PanelShell pinta el título, el menú y el contenido", () => {
    render(
      <PanelShell title="Administración" nav={[{ href: "/admin/usuarios", label: "Usuarios" }]}>
        <p>contenido</p>
      </PanelShell>,
    );
    expect(screen.getByRole("link", { name: "Usuarios" })).toHaveAttribute("href", "/admin/usuarios");
    expect(screen.getByText("contenido")).toBeInTheDocument();
  });

  it("PageHeader con botón de volver y acción", () => {
    render(
      <PageHeader title="Seguimiento" subtitle="Sub" backHref="/recolecciones" action={<span>X</span>} />,
    );
    expect(screen.getByRole("heading", { name: "Seguimiento" })).toBeInTheDocument();
    expect(screen.getByText("Sub")).toBeInTheDocument();
    expect(screen.getAllByRole("link")[0]).toHaveAttribute("href", "/recolecciones");
  });

  it("TodoScreen, Brand, EmptyState, Spinner y AdminSearch", () => {
    render(
      <>
        <TodoScreen owner="Joshua" figma="02 Inicio" tasks={["Lista de puntos"]} />
        <BrandMark />
        <BrandName />
        <EmptyState title="Vacío" description="Nada aún" action={<button>Crear</button>} />
        <Spinner />
        <Skeleton />
        <AdminSearch defaultValue="ana" placeholder="Buscar usuarios" />
      </>,
    );
    expect(screen.getByText("Lista de puntos")).toBeInTheDocument();
    expect(screen.getByText("Nada aún")).toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toHaveValue("ana");
  });

  it("ImpactGrid muestra el impacto del ciudadano", () => {
    render(
      <ImpactGrid impact={{ batteries: 12, oilLiters: 3, electronics: 1, waterProtectedLiters: 2500 }} />,
    );
    expect(screen.getByText("Pilas recicladas")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
  });
});

describe("NotificationBell", () => {
  it("muestra cuántas hay sin leer", async () => {
    m.getUnreadCount.mockResolvedValue(3);
    render(await NotificationBell());
    expect(screen.getByRole("link", { name: "Notificaciones (3 sin leer)" })).toBeInTheDocument();
  });

  it("si el API falla muestra la campana sin punto", async () => {
    m.getUnreadCount.mockRejectedValue(new Error("caído"));
    render(await NotificationBell());
    expect(screen.getByRole("link", { name: "Notificaciones" })).toBeInTheDocument();
  });

  it("BellLink sin props", () => {
    render(<BellLink />);
    expect(screen.getByRole("link", { name: "Notificaciones" })).toBeInTheDocument();
  });
});

describe("sesión en el cliente", () => {
  it("SessionLoader lee la cookie y SessionSync la copia al store", async () => {
    const user = { id: "9", email: "b@b.co", fullName: "Beto", roles: ["citizen"] as Role[] };
    m.getSessionUser.mockResolvedValue(user);
    render(await SessionLoader());
    expect(useSessionStore.getState().user).toEqual(user);

    render(<SessionSync user={null} />);
    expect(useSessionStore.getState().user).toBeNull();
  });
});

describe("PickupDetail", () => {
  it("admin: muestra al ciudadano y los EcoPuntos ganados", () => {
    render(
      <PickupDetail
        pickup={pickup({
          status: "DELIVERED",
          pointsAwarded: 120,
          user: { id: "u1", fullName: "Camila", email: "camila@ecopunto.co" },
          operator: { id: "o1", fullName: "Óscar" },
        })}
        backHref="/admin/recolecciones"
        isOwner={false}
        showCitizen
      />,
    );
    expect(screen.getByText("Recolección de Camila")).toBeInTheDocument();
    expect(screen.getByText(/camila@ecopunto.co/)).toBeInTheDocument();
    expect(screen.getByText(/Óscar/)).toBeInTheDocument();
    expect(screen.getByText("Ganaste +120 EcoPuntos")).toBeInTheDocument();
  });

  it("recién agendada: aviso verde y EcoPuntos por ganar", () => {
    render(<PickupDetail pickup={pickup()} backHref="/recolecciones" isOwner justScheduled />);
    expect(screen.getByText(/por asignar/)).toBeInTheDocument();
    expect(screen.getByText(/Ganarás \+50 EcoPuntos/)).toBeInTheDocument();
  });

  it("cancelada: sin EcoPuntos", () => {
    render(<PickupDetail pickup={pickup({ status: "CANCELLED" })} backHref="/recolecciones" isOwner />);
    expect(screen.getByText(/la recolección se canceló/)).toBeInTheDocument();
  });
});
