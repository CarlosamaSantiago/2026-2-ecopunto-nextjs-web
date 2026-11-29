import "server-only";
import type {
  Address,
  CollectionPoint,
  NearbyCollectionPoint,
  OpeningHour,
  Paginated,
  WasteCategory,
} from "@/types/api";
import { authHeaders, http } from "./client";

/** 👤 Joshua — /waste-categories, /collection-points, /addresses */

// ---------- Categorías ----------
export async function getCategories() {
  const { data } = await http.get<WasteCategory[]>("/waste-categories");
  return data;
}

export type CategoryInput = Omit<WasteCategory, "id" | "isActive"> & { isActive?: boolean };

export async function createCategory(input: CategoryInput) {
  const { data } = await http.post<WasteCategory>("/waste-categories", input, {
    headers: await authHeaders(),
  });
  return data;
}

export async function updateCategory(id: string, input: Partial<CategoryInput>) {
  const { data } = await http.patch<WasteCategory>(`/waste-categories/${id}`, input, {
    headers: await authHeaders(),
  });
  return data;
}

export async function deleteCategory(id: string) {
  await http.delete(`/waste-categories/${id}`, { headers: await authHeaders() });
}

// ---------- Puntos ----------
export interface PointsQuery {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  verified?: boolean;
}

export async function getPoints(params: PointsQuery = {}) {
  const { data } = await http.get<Paginated<CollectionPoint>>("/collection-points", { params });
  return data;
}

export async function getNearbyPoints(params: {
  lat: number;
  lng: number;
  category?: string;
  radiusKm?: number;
  limit?: number;
}) {
  const { data } = await http.get<NearbyCollectionPoint[]>("/collection-points/nearby", { params });
  return data;
}

export async function getPoint(id: string) {
  const { data } = await http.get<CollectionPoint>(`/collection-points/${id}`);
  return data;
}

export interface PointInput {
  name: string;
  description?: string;
  address: string;
  neighborhood: string;
  city?: string;
  latitude: number;
  longitude: number;
  phone?: string;
  openingHours: OpeningHour[];
  categoryIds: string[];
  operatorId?: string;
}

export async function createPoint(input: PointInput) {
  const { data } = await http.post<CollectionPoint>("/collection-points", input, {
    headers: await authHeaders(),
  });
  return data;
}

export async function updatePoint(id: string, input: Partial<PointInput>) {
  const { data } = await http.patch<CollectionPoint>(`/collection-points/${id}`, input, {
    headers: await authHeaders(),
  });
  return data;
}

export async function setPointVerified(id: string, isVerified: boolean) {
  const { data } = await http.patch<CollectionPoint>(
    `/collection-points/${id}/verification`,
    { isVerified },
    { headers: await authHeaders() },
  );
  return data;
}

export async function deletePoint(id: string) {
  await http.delete(`/collection-points/${id}`, { headers: await authHeaders() });
}

export async function registerDropOff(
  pointId: string,
  input: { userEmail: string; categoryId: string; quantity: number },
) {
  const { data } = await http.post(`/collection-points/${pointId}/drop-offs`, input, {
    headers: await authHeaders(),
  });
  return data;
}

// ---------- Direcciones ----------
export type AddressInput = Pick<Address, "label" | "line"> &
  Partial<Pick<Address, "neighborhood" | "city" | "latitude" | "longitude" | "isDefault">>;

export async function getMyAddresses() {
  const { data } = await http.get<Address[]>("/addresses", { headers: await authHeaders() });
  return data;
}

export async function createAddress(input: AddressInput) {
  const { data } = await http.post<Address>("/addresses", input, { headers: await authHeaders() });
  return data;
}

export async function updateAddress(id: string, input: Partial<AddressInput>) {
  const { data } = await http.patch<Address>(`/addresses/${id}`, input, { headers: await authHeaders() });
  return data;
}

export async function setDefaultAddress(id: string) {
  // Body vacío {} (no null): el parser JSON del backend rechaza "null".
  const { data } = await http.patch<Address>(
    `/addresses/${id}/default`,
    {},
    {
      headers: await authHeaders(),
    },
  );
  return data;
}

export async function deleteAddress(id: string) {
  await http.delete(`/addresses/${id}`, { headers: await authHeaders() });
}
