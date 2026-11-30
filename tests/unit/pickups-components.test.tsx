import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PickupStepOne } from "@/components/pickups/PickupStepOne";
import { StepProgress } from "@/components/pickups/StepProgress";
import { usePickupDraftStore } from "@/store/pickup-draft.store";
import type { WasteCategory } from "@/types/api";

/** 👤 María José — componentes del flujo de agendar. */

const category = (id: string, slug: string, name: string, pointsReward: number): WasteCategory => ({
  id,
  slug,
  name,
  description: `${name} de prueba`,
  deliveryInstructions: "",
  icon: slug,
  pointsReward,
  isActive: true,
});

const categories = [category("c1", "pilas", "Pilas", 50), category("c2", "aceite", "Aceite", 50)];

describe("StepProgress", () => {
  it("anuncia el paso actual", () => {
    render(<StepProgress step={1} total={2} />);
    expect(screen.getByText("Paso 1 de 2")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
  });
});

describe("PickupStepOne", () => {
  beforeEach(() => usePickupDraftStore.getState().reset());

  it("Continuar está deshabilitado hasta elegir un residuo", async () => {
    render(<PickupStepOne categories={categories} />);
    expect(screen.getByRole("button", { name: "Continuar" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "1 bolsa" })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: /Pilas/ }));

    expect(screen.getByRole("link", { name: "Continuar" })).toHaveAttribute("href", "/agendar/fecha");
    expect(screen.getByRole("button", { name: /Pilas/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("guarda la selección en el store y suma los EcoPuntos", async () => {
    render(<PickupStepOne categories={categories} />);
    await userEvent.click(screen.getByRole("button", { name: /Pilas/ }));
    await userEvent.click(screen.getByRole("button", { name: /Aceite/ }));
    await userEvent.click(screen.getByRole("button", { name: "Más de 3" }));

    expect(screen.getByText("Ganarás +100 EcoPuntos cuando la entreguemos")).toBeInTheDocument();
    expect(usePickupDraftStore.getState().items).toEqual([
      { categoryId: "c1", quantity: "MORE_THAN_THREE" },
      { categoryId: "c2", quantity: "MORE_THAN_THREE" },
    ]);
  });

  it("muestra lo que ya estaba en el borrador (sessionStorage)", () => {
    usePickupDraftStore.getState().toggleCategory("c2");
    render(<PickupStepOne categories={categories} />);
    expect(screen.getByRole("button", { name: /Aceite/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "1 bolsa" })).toHaveAttribute("aria-pressed", "true");
  });
});
