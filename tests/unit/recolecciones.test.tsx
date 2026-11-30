import { render, screen, within } from "@testing-library/react";
import { PickupCard } from "@/components/pickups/PickupCard";
import { PickupStatusBadge } from "@/components/pickups/PickupStatusBadge";
import { PickupTimeline } from "@/components/pickups/PickupTimeline";
import { StatusFilter } from "@/components/pickups/StatusFilter";
import { parseStatus } from "@/lib/pickups";
import type { Pickup, PickupStatusLog, WasteCategory } from "@/types/api";

/** 👤 María José — seguimiento y lista de recolecciones. */

const pilas: WasteCategory = {
  id: "c1",
  slug: "pilas",
  name: "Pilas",
  description: "",
  deliveryInstructions: "",
  icon: "battery",
  pointsReward: 50,
  isActive: true,
};

const pickup = (overrides: Partial<Pickup> = {}): Pickup => ({
  id: "p1",
  addressLine: "Cl. 13 # 66-40",
  scheduledDate: "2026-12-01",
  timeSlot: "10:00-12:00",
  notes: null,
  fee: 10000,
  status: "SCHEDULED",
  pointsAwarded: 0,
  items: [{ id: "i1", category: pilas, quantity: "ONE_BAG" }],
  createdAt: "2026-11-29T15:00:00Z",
  ...overrides,
});

const log = (status: PickupStatusLog["status"], createdAt: string, note: string | null = null) => ({
  id: status,
  status,
  note,
  createdAt,
});

it("parseStatus solo acepta estados reales", () => {
  expect(parseStatus("DELIVERED")).toBe("DELIVERED");
  expect(parseStatus(["ON_THE_WAY"])).toBe("ON_THE_WAY");
  expect(parseStatus("VOLANDO")).toBeUndefined();
  expect(parseStatus(undefined)).toBeUndefined();
});

it("PickupStatusBadge muestra el estado en español", () => {
  render(<PickupStatusBadge status="ON_THE_WAY" />);
  expect(screen.getByText("En camino")).toBeInTheDocument();
});

describe("PickupTimeline", () => {
  it("marca los pasos hechos y el actual", () => {
    render(
      <PickupTimeline
        status="ON_THE_WAY"
        history={[log("SCHEDULED", "2026-11-29T15:00:00Z"), log("ON_THE_WAY", "2026-11-30T15:30:00Z")]}
      />,
    );
    const steps = within(screen.getByRole("list", { name: "Seguimiento de la recolección" })).getAllByRole(
      "listitem",
    );
    expect(steps).toHaveLength(4);
    expect(steps[0]).toHaveTextContent("Agendada (completado)");
    expect(steps[1]).toHaveAttribute("aria-current", "step");
    expect(steps[1]).toHaveTextContent("En camino (estado actual)");
    expect(steps[1]).toHaveTextContent("30 de nov, 10:30 a. m."); // 15:30 UTC = 10:30 en Cali
    expect(steps[3]).not.toHaveTextContent("completado");
  });

  it("entregada = todos los pasos completados", () => {
    render(<PickupTimeline status="DELIVERED" />);
    expect(screen.getAllByText(/\(completado\)/)).toHaveLength(4);
  });

  it("cancelada muestra el aviso con la nota del historial", () => {
    render(
      <PickupTimeline
        status="CANCELLED"
        history={[log("CANCELLED", "2026-11-29T15:00:00Z", "Cancelada por el ciudadano")]}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Recolección cancelada");
    expect(screen.getByRole("status")).toHaveTextContent("Cancelada por el ciudadano");
  });
});

describe("PickupCard", () => {
  it("antes de entregar muestra los EcoPuntos que ganará", () => {
    render(<PickupCard pickup={pickup()} />);
    expect(screen.getByText("Ganarás +50 EcoPuntos")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/recolecciones/p1");
  });

  it("entregada muestra los EcoPuntos que ganó de verdad", () => {
    render(<PickupCard pickup={pickup({ status: "DELIVERED", pointsAwarded: 50 })} />);
    expect(screen.getByText("Ganaste +50 EcoPuntos")).toBeInTheDocument();
    expect(screen.getByText("Entregada")).toBeInTheDocument();
  });
});

it("StatusFilter marca el filtro activo y arma los links", () => {
  render(<StatusFilter basePath="/recolecciones" current="DELIVERED" />);
  expect(screen.getByRole("link", { name: "Todas" })).toHaveAttribute("href", "/recolecciones");
  expect(screen.getByRole("link", { name: "Entregada" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "Cancelada" })).toHaveAttribute(
    "href",
    "/recolecciones?status=CANCELLED",
  );
});
