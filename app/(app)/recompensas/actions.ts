"use server";

import { revalidatePath } from "next/cache";
import { redeemReward } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import { requireUser } from "@/lib/session";

/**
 * 👤 María José — canjear un cupón (POST /rewards/:id/redeem).
 * El backend lo hace en UNA transacción: valida stock y saldo, descuenta y genera el código.
 * Si no alcanza el saldo responde 400 "EcoPuntos insuficientes..." y lo mostramos tal cual.
 */
export async function redeemRewardAction(rewardId: string): Promise<FormState> {
  await requireUser();
  try {
    const redemption = await redeemReward(rewardId);
    revalidatePath("/recompensas");
    return {
      ok: true,
      message: "¡Canje exitoso!",
      values: { code: redemption.code, title: redemption.reward.title, cost: String(redemption.cost) },
    };
  } catch (error) {
    return { message: toUserMessage(error) };
  }
}
