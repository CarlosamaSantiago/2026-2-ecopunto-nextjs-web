"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as pointsApi from "@/lib/api/points";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import { requireRole } from "@/lib/session";
import { pointFormDataToInput, pointSchema } from "@/lib/validation/points.schema";
import { fieldErrors } from "@/lib/validation/auth.schema";

/** 👤 Joshua — Server Actions del CRUD de puntos (solo admin). */

const LIST = "/admin/puntos";

function parse(formData: FormData) {
  const input = pointFormDataToInput(formData);
  // Todo lo que escribió (incluidos checkboxes y horas) para no borrarle el formulario si hay error.
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && key !== "categoryIds" && !key.startsWith("$ACTION")) values[key] = value;
  }
  values.categoryIds = input.categoryIds.join(",");
  return { parsed: pointSchema.safeParse(input), values };
}

export async function createPointAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireRole("admin");
  const { parsed, values } = parse(formData);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  try {
    await pointsApi.createPoint(parsed.data);
  } catch (error) {
    return { message: toUserMessage(error), values };
  }
  revalidatePath(LIST);
  redirect(`${LIST}?creado=1`);
}

export async function updatePointAction(
  id: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const { parsed, values } = parse(formData);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  try {
    await pointsApi.updatePoint(id, parsed.data);
  } catch (error) {
    return { message: toUserMessage(error), values };
  }
  revalidatePath(LIST);
  revalidatePath(`/puntos/${id}`);
  return { ok: true, message: "Punto actualizado", values };
}

export async function setPointVerifiedAction(id: string, isVerified: boolean): Promise<FormState> {
  await requireRole("admin");
  try {
    await pointsApi.setPointVerified(id, isVerified);
  } catch (error) {
    return { message: toUserMessage(error) };
  }
  revalidatePath(LIST);
  revalidatePath(`${LIST}/${id}/editar`);
  return { ok: true, message: isVerified ? "Sello de verificado otorgado" : "Sello de verificado retirado" };
}

export async function deletePointAction(id: string): Promise<FormState> {
  await requireRole("admin");
  try {
    await pointsApi.deletePoint(id);
  } catch (error) {
    return { message: toUserMessage(error) };
  }
  revalidatePath(LIST);
  redirect(`${LIST}?eliminado=1`);
}
