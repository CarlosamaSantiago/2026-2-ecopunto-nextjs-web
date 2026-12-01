"use server";

import { cookies } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import * as authApi from "@/lib/api/auth";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import type { Role } from "@/types/api";
import { createSession, deleteSession } from "@/lib/session";
import { canAccess, HOME_PATH } from "@/lib/routes";
import { safeRedirectPath } from "@/lib/utils";
import { fieldErrors, loginSchema, registerSchema, twoFactorSchema } from "@/lib/validation/auth.schema";

/** 👤 Santiago — Server Actions de autenticación */

const TFA_COOKIE = "tfa_token"; // token temporal entre login y código 2FA

/** A dónde mandar al usuario después de loguearse: ?from si puede entrar, si no /inicio. */
function destination(from: FormDataEntryValue | null, roles: Role[]) {
  const path = safeRedirectPath(from, HOME_PATH);
  return canAccess(path, roles) ? path : HOME_PATH;
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { email: String(formData.get("email") ?? "") };
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  let roles: Role[] = [];
  try {
    const res = await authApi.login(parsed.data.email, parsed.data.password);

    if (res.requiresTwoFactor && res.tempToken) {
      (await cookies()).set(TFA_COOKIE, res.tempToken, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 300,
      });
      redirect(`/login/2fa?from=${encodeURIComponent(safeRedirectPath(formData.get("from"), HOME_PATH))}`);
    }
    await createSession(res.token!);
    roles = res.user?.roles ?? [];
  } catch (error) {
    // redirect() lanza un error especial de Next: hay que dejarlo pasar.
    unstable_rethrow(error);
    return { message: toUserMessage(error), values };
  }

  redirect(destination(formData.get("from"), roles));
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = {
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? ""),
  };
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  try {
    const res = await authApi.register(parsed.data);
    await createSession(res.token!);
  } catch (error) {
    return { message: toUserMessage(error), values };
  }

  redirect("/inicio");
}

/** Segundo paso del login: valida el código TOTP con el tempToken guardado en la cookie. */
export async function verifyTwoFactorAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = twoFactorSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  const store = await cookies();
  const tempToken = store.get(TFA_COOKIE)?.value;
  if (!tempToken) return { message: "Tu sesión de verificación expiró. Inicia sesión de nuevo." };

  let roles: Role[] = [];
  try {
    const res = await authApi.verifyTwoFactor(tempToken, parsed.data.code);
    await createSession(res.token!);
    store.delete(TFA_COOKIE);
    roles = res.user?.roles ?? [];
  } catch (error) {
    return { message: toUserMessage(error) };
  }

  redirect(destination(formData.get("from"), roles));
}

export async function logoutAction() {
  try {
    await authApi.logout(); // invalida el token en el backend (tokenVersion)
  } catch {
    // Si el backend falla igual cerramos la sesión local.
  }
  await deleteSession();
  redirect("/login");
}
