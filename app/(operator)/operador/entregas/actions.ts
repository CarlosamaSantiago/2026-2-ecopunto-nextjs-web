"use server";

import { registerDropOff } from "@/lib/api/points";
import { toUserMessage } from "@/lib/api/client";
import type { FormState } from "@/lib/form-state";
import { requireRole } from "@/lib/session";
import { formatPoints } from "@/lib/utils";
import { dropOffSchema } from "@/lib/validation/points.schema";
import { fieldErrors } from "@/lib/validation/auth.schema";

/** 👤 Joshua — el operador registra la entrega de un ciudadano en su punto. */
export async function registerDropOffAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireRole("operator", "admin");
  const values = {
    pointId: String(formData.get("pointId") ?? ""),
    userEmail: String(formData.get("userEmail") ?? ""),
    categoryId: String(formData.get("categoryId") ?? ""),
    quantity: String(formData.get("quantity") ?? ""),
  };
  const parsed = dropOffSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const { pointId, ...input } = parsed.data;
  try {
    const dropOff = (await registerDropOff(pointId, input)) as { pointsAwarded?: number };
    const points = dropOff.pointsAwarded ?? 0;
    return {
      ok: true,
      message: `Entrega registrada: +${formatPoints(points)} EcoPuntos para ${input.userEmail}`,
      // Deja punto y categoría elegidos para registrar la siguiente entrega más rápido.
      values: { pointId, categoryId: input.categoryId, userEmail: "", quantity: "" },
    };
  } catch (error) {
    return { message: toUserMessage(error), values };
  }
}
