"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ShieldCheck } from "lucide-react";
import { verifyTwoFactorAction } from "@/app/(auth)/actions";
import { FormError, TextField } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { initialFormState } from "@/lib/form-state";

/** Segundo paso del login: código de 6 dígitos de Google Authenticator / Authy. */
export function TwoFactorForm({ from }: { from?: string }) {
  const [state, action] = useActionState(verifyTwoFactorAction, initialFormState);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="from" value={from ?? "/inicio"} />
      <FormError message={state.message} />
      <TextField
        label="Código de verificación"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        pattern="\d{6}"
        placeholder="123456"
        autoFocus
        icon={<ShieldCheck className="size-4" />}
        className="tracking-[0.4em]"
        error={state.errors?.code}
      />
      <SubmitButton>Verificar</SubmitButton>
      <p className="text-ink-500 text-center text-sm">
        ¿Problemas con el código?{" "}
        <Link href="/login" className="text-brand-700 font-semibold">
          Volver a iniciar sesión
        </Link>
      </p>
    </form>
  );
}
