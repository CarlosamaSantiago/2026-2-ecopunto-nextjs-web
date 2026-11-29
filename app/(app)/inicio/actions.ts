"use server";

import { z } from "zod";
import { getNearbyPoints } from "@/lib/api/points";
import { toUserMessage } from "@/lib/api/client";
import type { NearbyCollectionPoint } from "@/types/api";

/** 👤 Joshua — el recomendador, llamado desde el cliente (mapa + lista del inicio). */

const nearbySchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  category: z.string().optional(),
  radiusKm: z.number().positive().max(50).default(10),
  limit: z.number().int().min(1).max(50).default(10),
});

export type NearbyResult = { ok: true; points: NearbyCollectionPoint[] } | { ok: false; message: string };

export async function fetchNearbyAction(input: z.input<typeof nearbySchema>): Promise<NearbyResult> {
  const parsed = nearbySchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Ubicación inválida" };
  const { category, ...rest } = parsed.data;
  try {
    const points = await getNearbyPoints({
      ...rest,
      category: category && category !== "todos" ? category : undefined,
    });
    return { ok: true, points };
  } catch (error) {
    return { ok: false, message: toUserMessage(error) };
  }
}
