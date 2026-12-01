"use server";

import { revalidatePath } from "next/cache";
import { toUserMessage } from "@/lib/api/client";
import { updateProfile } from "@/lib/api/users";
import type { FormState } from "@/lib/form-state";
import { requireUser } from "@/lib/session";
import { fieldErrors } from "@/lib/validation/auth.schema";
import { profileSchema } from "@/lib/validation/profile.schema";

/** 👤 Santiago — Server Actions del perfil. */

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
