import { create } from "zustand";
import type { CategorySlug } from "@/types/api";

/**
 * 👤 Joshua — Filtro de la pantalla de inicio (chips Todos / Pilas / Electrónicos / Aceite)
 * y ubicación del usuario. Lo comparten la lista de "Puntos cercanos", Cómo llegar y Buscar.
 */
const CALI_CENTER = { lat: 3.4516, lng: -76.532 };

interface MapFilterState {
  category: CategorySlug | "todos";
  location: { lat: number; lng: number };
  locationGranted: boolean;
  setCategory: (category: CategorySlug | "todos") => void;
  setLocation: (lat: number, lng: number) => void;
}

export const useMapFilterStore = create<MapFilterState>()((set) => ({
  category: "todos",
  location: CALI_CENTER,
  locationGranted: false,
  setCategory: (category) => set({ category }),
  setLocation: (lat, lng) => set({ location: { lat, lng }, locationGranted: true }),
}));
