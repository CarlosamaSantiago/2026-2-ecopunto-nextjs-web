"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createReward, deleteReward, updateReward } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import { requireRole } from "@/lib/session";
import { fieldErrors } from "@/lib/validation/auth.schema";
import { rewardFormDataToInput, rewardSchema } from "@/lib/validation/rewards.schema";

/** 👤 María José — CRUD de cupones (solo admin). Cada acción vuelve a revisar el rol en el servidor. */

const LIST = "/admin/recompensas";

function parse(formData: FormData) {
  const input = rewardFormDataToInput(formData);
  return { parsed: rewardSchema.safeParse(input), values: input };
}

function refresh() {
  revalidatePath(LIST);
  revalidatePath("/recompensas"); // el catálogo del ciudadano también cambia
}

export async function createRewardAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireRole("admin");
  const { parsed, values } = parse(formData);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  try {
    // POST no acepta stock null: si es ilimitado simplemente no se manda.
    const { stock, ...rest } = parsed.data;
    await createReward(stock === null ? rest : { ...rest, stock });
  } catch (error) {
    return { message: toUserMessage(error), values };
  }
  refresh();
  redirect(`${LIST}?creado=1`);
}

export async function updateRewardAction(
  id: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const { parsed, values } = parse(formData);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  try {
    await updateReward(id, parsed.data);
  } catch (error) {
    return { message: toUserMessage(error), values };
  }
  refresh();
  return { ok: true, message: "Cupón actualizado", values };
}

export async function deleteRewardAction(id: string): Promise<FormState> {
  await requireRole("admin");
  try {
    await deleteReward(id); // soft delete en el backend: isActive = false
  } catch (error) {
    return { message: toUserMessage(error) };
  }
  refresh();
  redirect(`${LIST}?eliminado=1`);
}
