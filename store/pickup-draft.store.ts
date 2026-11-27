import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { PickupQuantity, TimeSlot } from "@/types/api";

/**
 * 👤 María José — Borrador del flujo "Agendar recolección" (2 pasos del Figma).
 * Paso 1 (/agendar):        qué entrega + cantidad
 * Paso 2 (/agendar/fecha):  día, franja, dirección, notas -> Server Action createPickup
 *
 * Se guarda en sessionStorage: si recarga la página entre pasos, no pierde lo elegido.
 */
export interface PickupDraftItem {
  categoryId: string;
  quantity: PickupQuantity;
}

interface PickupDraftState {
  items: PickupDraftItem[];
  scheduledDate: string | null;
  timeSlot: TimeSlot | null;
  addressId: string | null;
  notes: string;
  toggleCategory: (categoryId: string) => void;
  setQuantity: (quantity: PickupQuantity) => void;
  setSchedule: (
    data: Partial<Pick<PickupDraftState, "scheduledDate" | "timeSlot" | "addressId" | "notes">>,
  ) => void;
  isStepOneValid: () => boolean;
  reset: () => void;
}

const initial = { items: [], scheduledDate: null, timeSlot: null, addressId: null, notes: "" };

export const usePickupDraftStore = create<PickupDraftState>()(
  persist(
    (set, get) => ({
      ...initial,
      toggleCategory: (categoryId) =>
        set(({ items }) => ({
          items: items.some((i) => i.categoryId === categoryId)
            ? items.filter((i) => i.categoryId !== categoryId)
            : [...items, { categoryId, quantity: items[0]?.quantity ?? "ONE_BAG" }],
        })),
      // En el Figma la cantidad es una sola para toda la recolección.
      setQuantity: (quantity) => set(({ items }) => ({ items: items.map((i) => ({ ...i, quantity })) })),
      setSchedule: (data) => set(data),
      isStepOneValid: () => get().items.length > 0,
      reset: () => set(initial),
    }),
    { name: "ecopunto-pickup-draft", storage: createJSONStorage(() => sessionStorage) },
  ),
);
