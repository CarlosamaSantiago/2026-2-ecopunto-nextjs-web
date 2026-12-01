"use server";

import { revalidatePath } from "next/cache";
import { toUserMessage } from "@/lib/api/client";
import { createCategory, deleteCategory, updateCategory } from "@/lib/api/points";
import { updateUserRoles, updateUserStatus } from "@/lib/api/users";
import type { FormState } from "@/lib/form-state";
import { requireRole } from "@/lib/session";
import { fieldErrors } from "@/lib/validation/auth.schema";
import { categorySchema, rolesSchema } from "@/lib/validation/profile.schema";

/**
 * 👤 Santiago — Server Actions del panel admin (usuarios y categorías).
 * Cada una vuelve a verificar el rol: una Server Action es un endpoint público.
 */

// ---------- Usuarios ----------

/** Uso: useActionState(updateUserRolesAction.bind(null, userId), initialFormState) */
export async function updateUserRolesAction(
  userId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const parsed = rolesSchema.safeParse({ roles: formData.getAll("roles") });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  try {
    await updateUserRoles(userId, parsed.data.roles);
  } catch (error) {
    return { message: toUserMessage(error) };
  }

  revalidatePath("/admin/usuarios", "layout");
  return {
    ok: true,
    message: "Roles actualizados. El usuario debe volver a iniciar sesión para verlos.",
  };
}

export async function updateUserStatusAction(userId: string, isActive: boolean): Promise<FormState> {
  await requireRole("admin");
  try {
    await updateUserStatus(userId, isActive);
  } catch (error) {
    return { message: toUserMessage(error) };
  }

  revalidatePath("/admin/usuarios", "layout");
  return { ok: true, message: isActive ? "Usuario activado" : "Usuario desactivado y sesiones cerradas" };
}

// ---------- Categorías ----------

const categoryValues = (formData: FormData) =>
  Object.fromEntries(
    ["slug", "name", "description", "deliveryInstructions", "icon", "pointsReward"].map((k) => [
      k,
      String(formData.get(k) ?? ""),
    ]),
  );

export async function createCategoryAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireRole("admin");
  const values = categoryValues(formData);
  const parsed = categorySchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  try {
    await createCategory(parsed.data);
  } catch (error) {
    return { message: toUserMessage(error), values };
  }

  revalidatePath("/admin/categorias");
  return { ok: true, message: `Categoría "${parsed.data.name}" creada` };
}

/** Uso: useActionState(updateCategoryAction.bind(null, id), ...) */
export async function updateCategoryAction(
  categoryId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const values = categoryValues(formData);
  const parsed = categorySchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  try {
    await updateCategory(categoryId, parsed.data);
  } catch (error) {
    return { message: toUserMessage(error), values };
  }

  revalidatePath("/admin/categorias");
  return { ok: true, message: "Categoría actualizada", values };
}

export async function deleteCategoryAction(categoryId: string): Promise<FormState> {
  await requireRole("admin");
  try {
    await deleteCategory(categoryId);
  } catch (error) {
    return { message: toUserMessage(error) };
  }

  revalidatePath("/admin/categorias");
  return { ok: true, message: "Categoría desactivada" };
}
