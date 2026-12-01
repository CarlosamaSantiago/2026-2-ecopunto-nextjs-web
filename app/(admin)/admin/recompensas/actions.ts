"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createReward, deleteReward, updateReward } from "@/lib/api/pickups";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import { requireRole } from "@/lib/session";
import { fieldErrors } from "@/lib/validation/auth.schema";
import { rewardFormDataToInput, rewardSchema } from "@/lib/validation/rewards.schema";

// crear, editar y eliminar cupones (solo admin)

const LIST = "/admin/recompensas";

// lee el formulario y lo valida
function parse(formData: FormData) {
  const input = rewardFormDataToInput(formData);
  return { parsed: rewardSchema.safeParse(input), values: input };
}

// refresca la lista del admin y el catalogo del ciudadano
function refresh() {
  revalidatePath(LIST);
  revalidatePath("/recompensas");
}

// crear cupon
export async function createRewardAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireRole("admin");
  const { parsed, values } = parse(formData);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  try {
    // si el stock es ilimitado (null) no se manda
    const { stock, ...rest } = parsed.data;
    if (stock === null) {
      await createReward(rest);
    } else {
      await createReward({ ...rest, stock });
    }
  } catch (error) {
    return { message: toUserMessage(error), values };
  }
  refresh();
  // vuelve a la lista con el aviso de creado
  redirect(`${LIST}?creado=1`);
}

// editar cupon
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

// eliminar cupon (el backend solo lo desactiva)
export async function deleteRewardAction(id: string): Promise<FormState> {
  await requireRole("admin");
  try {
    await deleteReward(id);
  } catch (error) {
    return { message: toUserMessage(error) };
  }
  refresh();
  redirect(`${LIST}?eliminado=1`);
}
