import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OperatorPickupCard } from "@/components/operator/OperatorPickupCard";
import type { Pickup } from "@/types/api";

/** 👤 María José — tarjeta del panel del operador (máquina de estados en la UI). */

const changePickupStatusAction = vi.fn();
vi.mock("@/app/(operator)/operador/actions", () => ({
  changePickupStatusAction: (...args: unknown[]) => changePickupStatusAction(...args),
}));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
});

const pickup = (status: Pickup["status"]): Pickup => ({
  id: "p1",
  addressLine: "Cl. 13 # 66-40",
  scheduledDate: "2026-12-01",
  timeSlot: "10:00-12:00",
  notes: "Portería",
  fee: 10000,
  status,
  pointsAwarded: 0,
  items: [
    {
      id: "i1",
      quantity: "ONE_BAG",
      category: {
        id: "c1",
        slug: "pilas",
        name: "Pilas",
        description: "",
        deliveryInstructions: "",
        icon: "battery",
        pointsReward: 50,
        isActive: true,
      },
    },
  ],
  createdAt: "2026-11-29T15:00:00Z",
});

beforeEach(() => changePickupStatusAction.mockReset().mockResolvedValue({ ok: true, message: "ok" }));

it("Agendada: el botón avanza a En camino sin confirmación", async () => {
  render(<OperatorPickupCard pickup={pickup("SCHEDULED")} />);
  await userEvent.click(screen.getByRole("button", { name: "Marcar: En camino" }));
  expect(changePickupStatusAction).toHaveBeenCalledWith("p1", "SCHEDULED", "ON_THE_WAY");
});

it("Recogida: marcar Entregada pide confirmación y avisa los EcoPuntos", async () => {
  render(<OperatorPickupCard pickup={pickup("PICKED_UP")} />);
  await userEvent.click(screen.getByRole("button", { name: "Marcar: Entregada" }));
  expect(changePickupStatusAction).not.toHaveBeenCalled();
  expect(screen.getByText(/recibirá \+50 EcoPuntos/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Sí, entregada" }));
  expect(changePickupStatusAction).toHaveBeenCalledWith("p1", "PICKED_UP", "DELIVERED");
  // Recogida ya no se puede cancelar
  expect(screen.queryByRole("button", { name: "Cancelar" })).not.toBeInTheDocument();
});

it("Entregada o cancelada: no hay acciones", () => {
  render(<OperatorPickupCard pickup={pickup("DELIVERED")} />);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
