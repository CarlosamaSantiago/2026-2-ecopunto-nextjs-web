"use server";

import { revalidatePath } from "next/cache";
import * as pointsApi from "@/lib/api/points";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import { requireUser } from "@/lib/session";
import { addressSchema } from "@/lib/validation/points.schema";
import { fieldErrors } from "@/lib/validation/auth.schema";

/** 👤 Joshua — Server Actions de "Mis direcciones". */

const PATH = "/perfil/direcciones";

/** Crea (sin id) o edita (con id) una dirección. */
export async function saveAddressAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  const values = {
    label: String(formData.get("label") ?? ""),
    line: String(formData.get("line") ?? ""),
    neighborhood: String(formData.get("neighborhood") ?? ""),
  };
  const parsed = addressSchema.safeParse({
    ...values,
    isDefault: formData.get("isDefault") === "on" ? "on" : "",
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const { isDefault, ...data } = parsed.data;
  try {
    if (id) {
      await pointsApi.updateAddress(id, { ...data, ...(isDefault ? { isDefault: true } : {}) });
    } else {
      await pointsApi.createAddress({ ...data, ...(isDefault ? { isDefault: true } : {}) });
    }
  } catch (error) {
    return { message: toUserMessage(error), values };
  }

  revalidatePath(PATH);
  return { ok: true, message: id ? "Dirección actualizada" : "Dirección agregada" };
}

export async function setDefaultAddressAction(id: string): Promise<FormState> {
  await requireUser();
  try {
    await pointsApi.setDefaultAddress(id);
  } catch (error) {
    return { message: toUserMessage(error) };
  }
  revalidatePath(PATH);
  return { ok: true, message: "Dirección predeterminada actualizada" };
}

export async function deleteAddressAction(id: string): Promise<FormState> {
  await requireUser();
  try {
    await pointsApi.deleteAddress(id);
  } catch (error) {
    return { message: toUserMessage(error) };
  }
  revalidatePath(PATH);
  return { ok: true, message: "Dirección eliminada" };
}
