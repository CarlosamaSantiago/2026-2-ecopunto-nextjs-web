import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CategoryBadges } from "@/components/points/CategoryBadges";
import { CategoryChips } from "@/components/points/CategoryChips";
import { PointCard } from "@/components/points/PointCard";
import { VerifiedInfo } from "@/components/points/VerifiedInfo";
import { useMapFilterStore } from "@/store/map-filter.store";
import type { CollectionPoint } from "@/types/api";

/** 👤 Joshua — componentes de puntos. */

const pilas = {
  id: "c1",
  slug: "pilas",
  name: "Pilas",
  description: "",
  deliveryInstructions: "",
  icon: "battery",
  pointsReward: 50,
  isActive: true,
};
const aceite = { ...pilas, id: "c2", slug: "aceite", name: "Aceite de cocina usado" };

const point: CollectionPoint = {
  id: "p1",
  name: "EcoAcopio San Fernando",
  description: null,
  address: "Cl. 5 # 38-12",
  neighborhood: "San Fernando",
  city: "Cali",
  latitude: 3.43,
  longitude: -76.54,
  phone: null,
  openingHours: [1, 2, 3, 4, 5].map((day) => ({ day, opens: "07:00", closes: "18:00" })),
  isVerified: true,
  isActive: true,
  categories: [pilas, aceite],
};

describe("PointCard", () => {
  it("muestra nombre, sello, distancia, estado y categorías y enlaza al detalle", () => {
    render(<PointCard point={point} distanceKm={0.45} now={new Date("2026-11-30T10:00:00-05:00")} />);
    const link = screen.getByRole("link", { name: "Ver EcoAcopio San Fernando" });
    expect(link).toHaveAttribute("href", "/puntos/p1");
    expect(screen.getByText("Verificado")).toBeInTheDocument();
    expect(screen.getByText("450 m")).toBeInTheDocument();
    expect(screen.getByText("Abierto · cierra 6:00 p. m.")).toBeInTheDocument();
    expect(screen.getByText("Aceite de cocina usado")).toBeInTheDocument();
  });

  it("sin sello ni distancia cuando no aplica", () => {
    render(<PointCard point={{ ...point, isVerified: false }} now={new Date("2026-11-29T10:00:00-05:00")} />);
    expect(screen.queryByText("Verificado")).not.toBeInTheDocument();
    expect(screen.getByText("Cerrado · abre mañana 7:00 a. m.")).toBeInTheDocument();
  });
});

describe("CategoryBadges", () => {
  it("lista lo que recibe el punto", () => {
    render(<CategoryBadges categories={[pilas, { ...pilas, id: "c9", slug: "vidrio", name: "Vidrio" }]} />);
    expect(screen.getByRole("list", { name: "Qué recibe" }).children).toHaveLength(2);
    expect(screen.getByText("Vidrio")).toBeInTheDocument(); // categoría nueva: ícono genérico
  });
});

describe("CategoryChips (inicio)", () => {
  it("guarda la categoría en useMapFilterStore", async () => {
    useMapFilterStore.setState({ category: "todos" });
    render(<CategoryChips />);
    expect(screen.getByRole("button", { name: "Todos" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "Aceite" }));
    expect(useMapFilterStore.getState().category).toBe("aceite");
    expect(screen.getByRole("button", { name: "Aceite" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("VerifiedInfo", () => {
  it("abre y cierra el overlay", async () => {
    // jsdom no implementa <dialog>.showModal
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
      this.open = false;
    };
    render(<VerifiedInfo />);
    await userEvent.click(screen.getByRole("button", { name: "¿Qué significa Verificado?" }));
    expect(screen.getByRole("dialog", { name: "¿Qué significa Verificado?" })).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Entendido" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
