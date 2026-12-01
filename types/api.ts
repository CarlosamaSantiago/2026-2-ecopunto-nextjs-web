/**
 * Tipos que devuelve el API REST (2026-2-ecopunto-nestjs-api).
 * Son el espejo de las entidades del backend: si allá cambian, se cambian aquí.
 * Ver ARCHITECTURE.md §9 del backend para el contrato completo.
 */

export type Role = "admin" | "operator" | "citizen";

export interface Paginated<T> {
  data: T[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export interface ApiErrorBody {
  statusCode: number;
  message: string | string[];
  error?: string;
}

// ---------- Auth / Users (Santiago) ----------
export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  roles: Role[];
}

export interface AuthResponse {
  user?: AuthUser;
  token?: string;
  requiresTwoFactor?: boolean;
  tempToken?: string;
}

/** POST /auth/2fa/setup */
export interface TwoFactorSetup {
  otpauthUrl: string;
  qrCodeDataUrl: string; // imagen PNG en base64 para <img src>
  secret: string; // para escribirlo a mano si no se puede escanear
}

export interface User extends AuthUser {
  phone: string | null;
  isActive: boolean;
  ecoPoints: number;
  twoFactorEnabled: boolean;
  createdAt: string;
}

// ---------- Categorías / Puntos / Direcciones (Joshua) ----------
export type CategorySlug = "pilas" | "electronicos" | "aceite" | (string & {});

export interface WasteCategory {
  id: string;
  slug: CategorySlug;
  name: string;
  description: string;
  deliveryInstructions: string;
  icon: string;
  pointsReward: number;
  isActive: boolean;
}

export interface OpeningHour {
  day: number; // 0 = domingo ... 6 = sábado
  opens: string; // "07:00"
  closes: string; // "18:00"
}

export interface CollectionPoint {
  id: string;
  name: string;
  description: string | null;
  address: string;
  neighborhood: string;
  city: string;
  latitude: number;
  longitude: number;
  phone: string | null;
  openingHours: OpeningHour[];
  isVerified: boolean;
  isActive: boolean;
  categories: WasteCategory[];
}

export interface NearbyCollectionPoint extends CollectionPoint {
  distanceKm: number;
  isOpenNow: boolean;
}

export interface Address {
  id: string;
  label: string;
  line: string;
  neighborhood: string | null;
  city: string;
  latitude: number | null;
  longitude: number | null;
  isDefault: boolean;
}

// ---------- Recolecciones / Recompensas / Notificaciones (María José) ----------
export type PickupStatus = "SCHEDULED" | "ON_THE_WAY" | "PICKED_UP" | "DELIVERED" | "CANCELLED";
export type TimeSlot = "08:00-10:00" | "10:00-12:00" | "14:00-16:00" | "16:00-18:00";
export type PickupQuantity = "ONE_BAG" | "TWO_THREE_BAGS" | "MORE_THAN_THREE";

export interface PickupItem {
  id: string;
  category: WasteCategory;
  quantity: PickupQuantity;
}

export interface PickupStatusLog {
  id: string;
  status: PickupStatus;
  note: string | null;
  createdAt: string;
}

export interface Pickup {
  id: string;
  addressLine: string;
  scheduledDate: string; // YYYY-MM-DD
  timeSlot: TimeSlot;
  notes: string | null;
  fee: number;
  status: PickupStatus;
  pointsAwarded: number;
  items: PickupItem[];
  statusHistory?: PickupStatusLog[];
  operator?: Pick<User, "id" | "fullName"> | null;
  /** Dueño: el backend lo manda en el detalle (GET /pickups/:id), no en la lista. */
  user?: Pick<User, "id" | "fullName" | "email">;
  createdAt: string;
}

export interface Reward {
  id: string;
  title: string;
  description: string | null;
  cost: number;
  partner: string | null;
  icon: string;
  stock: number | null;
  isActive: boolean;
}

export interface Redemption {
  id: string;
  reward: Reward;
  cost: number;
  code: string;
  usedAt: string | null;
  createdAt: string;
}

export interface RewardsSummary {
  ecoPoints: number;
  level: { name: string; next: string | null; pointsToNext: number };
  impact: { batteries: number; oilLiters: number; electronics: number; waterProtectedLiters: number };
  stats: { pickups: number; pointsVisited: number; coupons: number };
}

export type EcoPointTransactionType = "PICKUP" | "DROP_OFF" | "REDEMPTION" | "ADJUSTMENT";

export interface EcoPointTransaction {
  id: string;
  amount: number;
  type: EcoPointTransactionType;
  description: string;
  createdAt: string;
}

export type NotificationType = "PICKUP_STATUS" | "POINTS" | "REWARD" | "SYSTEM";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  isRead: boolean;
  data: Record<string, unknown> | null;
  createdAt: string;
}
