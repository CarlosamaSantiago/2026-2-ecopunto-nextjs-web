import type { Address, CollectionPoint, Pickup, WasteCategory } from "@/types/api";

// datos de prueba que comparten varias pruebas

export const category = (id: string, name: string, pointsReward = 50): WasteCategory => ({
  id,
  slug: name.toLowerCase(),
  name,
  description: `${name} de prueba`,
  deliveryInstructions: `Entrega ${name.toLowerCase()} en bolsa`,
  icon: "battery",
  pointsReward,
  isActive: true,
});

export const categories = [category("c1", "Pilas"), category("c2", "Aceite", 80)];

export const point = (over: Partial<CollectionPoint> = {}): CollectionPoint => ({
  id: "pt1",
  name: "Punto Limonar",
  description: "Frente al parque",
  address: "Cl. 5 # 38-12",
  neighborhood: "Limonar",
  city: "Cali",
  latitude: 3.4,
  longitude: -76.5,
  phone: null,
  openingHours: [{ day: 1, opens: "07:00", closes: "17:00" }],
  isVerified: true,
  isActive: true,
  categories,
  ...over,
});

export const address = (over: Partial<Address> = {}): Address => ({
  id: "a1",
  label: "Casa",
  line: "Cl. 13 # 66-40",
  neighborhood: "Limonar",
  city: "Cali",
  latitude: null,
  longitude: null,
  isDefault: true,
  ...over,
});

export const pickup = (over: Partial<Pickup> = {}): Pickup => ({
  id: "p1",
  addressLine: "Cl. 13 # 66-40",
  scheduledDate: "2026-12-10",
  timeSlot: "10:00-12:00",
  notes: "Portería",
  fee: 10000,
  status: "SCHEDULED",
  pointsAwarded: 0,
  items: [{ id: "i1", quantity: "ONE_BAG", category: categories[0] }],
  createdAt: "2026-11-29T15:00:00Z",
  ...over,
});

// jsdom no trae showModal/close en <dialog>
export function polyfillDialog() {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
}
