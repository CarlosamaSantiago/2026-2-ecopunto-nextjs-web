"use server";

import { revalidatePath } from "next/cache";
import * as authApi from "@/lib/api/auth";
import { toUserMessage } from "@/lib/api/client";
import { updateProfile } from "@/lib/api/users";
import type { FormState } from "@/lib/form-state";
import { requireUser } from "@/lib/session";
import { fieldErrors, twoFactorSchema } from "@/lib/validation/auth.schema";
import { profileSchema } from "@/lib/validation/profile.schema";
import type { TwoFactorSetup } from "@/types/api";

/** 👤 Santiago — Server Actions del perfil y la seguridad de la cuenta. */

export async function updateProfileAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const values = {
    fullName: String(formData.get("fullName") ?? ""),
    phone: String(formData.get("phone") ?? ""),
  };
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  try {
    await updateProfile(parsed.data);
  } catch (error) {
    return { message: toUserMessage(error), values };
  }

  revalidatePath("/perfil");
  return { ok: true, message: "Perfil actualizado", values: parsed.data };
}

// ---------- 2FA ----------

export type TwoFactorSetupState = FormState & { setup?: TwoFactorSetup };

/** Paso 1: genera el secreto y el QR (el 2FA aún no queda activo). */
export async function startTwoFactorSetupAction(): Promise<TwoFactorSetupState> {
  await requireUser();
  try {
    return { ok: true, setup: await authApi.setupTwoFactor() };
  } catch (error) {
    return { message: toUserMessage(error) };
  }
}

/** Paso 2: confirma el primer código y activa el 2FA. */
export async function enableTwoFactorAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const parsed = twoFactorSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  try {
    await authApi.enableTwoFactor(parsed.data.code);
  } catch (error) {
    return { message: toUserMessage(error) };
  }

  revalidatePath("/perfil/seguridad");
  return { ok: true, message: "Verificación en dos pasos activada 🔒" };
}

export async function disableTwoFactorAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const parsed = twoFactorSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  try {
    await authApi.disableTwoFactor(parsed.data.code);
  } catch (error) {
    return { message: toUserMessage(error) };
  }

  revalidatePath("/perfil/seguridad");
  return { ok: true, message: "Verificación en dos pasos desactivada" };
}
