import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RewardCard } from "@/components/rewards/RewardCard";
import { RewardIcon } from "@/components/rewards/RewardIcon";
import { RewardsHeader } from "@/components/rewards/RewardsHeader";
import { TransactionList } from "@/components/rewards/TransactionList";
import { formatLiters, levelProgress, rewardAvailability } from "@/lib/rewards";
import type { Reward } from "@/types/api";

/** 👤 María José — recompensas: niveles, disponibilidad y componentes. */

const redeemRewardAction = vi.fn();
vi.mock("@/app/(app)/recompensas/actions", () => ({
  redeemRewardAction: (...args: unknown[]) => redeemRewardAction(...args),
}));

// jsdom no implementa <dialog>.showModal()/close()
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
});

const reward = (overrides: Partial<Reward> = {}): Reward => ({
  id: "r1",
  title: "10% en supermercado",
  description: null,
  cost: 500,
  partner: "Supermercado aliado",
  icon: "tag",
  stock: 10,
  isActive: true,
  ...overrides,
});

describe("levelProgress (copia de ECO_LEVELS del backend)", () => {
  it.each([
    [0, "Semilla", "Brote", 300, 0],
    [150, "Semilla", "Brote", 150, 50],
    [1250, "Guardián verde", "Héroe del planeta", 250, 50],
  ])("%i puntos → %s", (points, name, next, pointsToNext, percent) => {
    expect(levelProgress(points)).toEqual({ name, next, pointsToNext, percent });
  });

  it("en el nivel más alto la barra queda llena", () => {
    expect(levelProgress(2000)).toEqual({
      name: "Héroe del planeta",
      next: null,
      pointsToNext: 0,
      percent: 100,
    });
  });
});

describe("rewardAvailability", () => {
  it("disponible, faltan puntos o agotado", () => {
    expect(rewardAvailability(reward(), 600)).toEqual({ state: "available" });
    expect(rewardAvailability(reward(), 500)).toEqual({ state: "available" });
    expect(rewardAvailability(reward(), 120)).toEqual({ state: "insufficient", missing: 380 });
    expect(rewardAvailability(reward({ stock: 0 }), 9999)).toEqual({ state: "soldout" });
    expect(rewardAvailability(reward({ stock: null }), 500)).toEqual({ state: "available" });
  });
});

it("formatLiters usa separador de miles colombiano", () => {
  expect(formatLiters(120000)).toBe("120.000 L");
});

it("RewardsHeader muestra saldo, nivel y lo que falta", () => {
  render(<RewardsHeader points={1250} />);
  expect(screen.getByText("1.250")).toBeInTheDocument();
  expect(screen.getByText("Nivel Guardián verde")).toBeInTheDocument();
  expect(screen.getByText("Te faltan 250 para Héroe del planeta")).toBeInTheDocument();
  expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "50");
});

it("RewardIcon cae en el regalo si el ícono no existe", () => {
  const { container } = render(<RewardIcon name="no-existe" />);
  expect(container.querySelector("svg")).toHaveClass("lucide-gift");
});

it("TransactionList pinta ganancias en verde y gastos con signo menos", () => {
  render(
    <TransactionList
      transactions={[
        {
          id: "t1",
          amount: 100,
          type: "PICKUP",
          description: "Recolección",
          createdAt: "2026-11-29T15:00:00Z",
        },
        {
          id: "t2",
          amount: -500,
          type: "REDEMPTION",
          description: "Canje",
          createdAt: "2026-11-29T16:00:00Z",
        },
      ]}
    />,
  );
  expect(screen.getByText("+100")).toHaveClass("text-brand-700");
  expect(screen.getByText("−500")).toHaveClass("text-danger");
});

describe("RewardCard", () => {
  beforeEach(() => redeemRewardAction.mockReset());

  it("sin saldo suficiente muestra cuánto falta y no deja canjear", () => {
    render(<RewardCard reward={reward()} balance={200} />);
    expect(screen.getByRole("button", { name: /no disponible/ })).toHaveTextContent("Faltan 300");
    expect(screen.getByRole("button", { name: /no disponible/ })).toBeDisabled();
  });

  it("agotado", () => {
    render(<RewardCard reward={reward({ stock: 0 })} balance={9999} />);
    expect(screen.getByRole("button", { name: /no disponible/ })).toHaveTextContent("Agotado");
  });

  it("pide confirmación y muestra el código del canje", async () => {
    redeemRewardAction.mockResolvedValue({ ok: true, values: { code: "ECO-AB12-CD34" } });
    render(<RewardCard reward={reward()} balance={1250} />);

    await userEvent.click(screen.getByRole("button", { name: "Canjear 10% en supermercado" }));
    expect(redeemRewardAction).not.toHaveBeenCalled(); // primero confirma
    await userEvent.click(screen.getByRole("button", { name: "Sí, canjear" }));

    expect(redeemRewardAction).toHaveBeenCalledWith("r1");
    expect(await screen.findByText("ECO-AB12-CD34")).toBeInTheDocument();
    expect(screen.getByText("¡Canje exitoso!")).toBeInTheDocument();
  });
});
