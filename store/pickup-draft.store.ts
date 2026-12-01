import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { PickupQuantity, TimeSlot } from "@/types/api";

// borrador de agendar: paso 1 (que y cuanto) y paso 2 (dia, franja, direccion)
// se guarda en sessionStorage para no perderlo si se recarga la pagina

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

// como empieza el borrador
const initial = { items: [], scheduledDate: null, timeSlot: null, addressId: null, notes: "" };

export const usePickupDraftStore = create<PickupDraftState>()(
  persist(
    (set, get) => ({
      ...initial,

      // si la categoria ya esta la quita, si no la agrega
      toggleCategory: (categoryId) =>
        set(({ items }) => {
          const exists = items.some((i) => i.categoryId === categoryId);
          if (exists) {
            return { items: items.filter((i) => i.categoryId !== categoryId) };
          }
          // la nueva usa la misma cantidad que las demas
          const quantity = items[0]?.quantity ?? "ONE_BAG";
          return { items: [...items, { categoryId, quantity }] };
        }),

      // la cantidad es una sola para toda la recoleccion
      setQuantity: (quantity) => set(({ items }) => ({ items: items.map((i) => ({ ...i, quantity })) })),

      // guarda dia, franja, direccion o notas
      setSchedule: (data) => set(data),

      // el paso 1 sirve si hay al menos una categoria
      isStepOneValid: () => get().items.length > 0,

      // limpia todo al confirmar
      reset: () => set(initial),
    }),
    { name: "ecopunto-pickup-draft", storage: createJSONStorage(() => sessionStorage) },
  ),
);
