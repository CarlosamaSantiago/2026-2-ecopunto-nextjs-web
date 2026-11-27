"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import type { FormState } from "@/lib/form-state";

/**
 * Muestra un toast cuando una Server Action termina (éxito o error).
 *
 *   const [state, action] = useActionState(createPointAction, initialFormState);
 *   useActionToast(state);
 */
export function useActionToast(state: FormState) {
  useEffect(() => {
    if (!state.message) return;
    if (state.ok) toast.success(state.message);
    else toast.error(state.message);
  }, [state]);
}
