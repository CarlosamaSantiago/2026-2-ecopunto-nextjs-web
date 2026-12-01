"use server";

import { revalidatePath } from "next/cache";
import { redeemReward } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import { requireUser } from "@/lib/session";

// canjear un cupon. el backend revisa stock y saldo, descuenta y crea el codigo
export async function redeemRewardAction(rewardId: string): Promise<FormState> {
  await requireUser();
  try {
    const redemption = await redeemReward(rewardId);
    // recarga la pagina con el saldo nuevo
    revalidatePath("/recompensas");
    // devuelve el codigo para mostrarlo
    return {
      ok: true,
      message: "¡Canje exitoso!",
      values: { code: redemption.code, title: redemption.reward.title, cost: String(redemption.cost) },
    };
  } catch (error) {
    // ej: ecopuntos insuficientes o agotado
    return { message: toUserMessage(error) };
  }
}
