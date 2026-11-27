"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Lock, Mail } from "lucide-react";
import { loginAction } from "@/app/(auth)/actions";
import { FormError, TextField } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { initialFormState } from "@/lib/form-state";

export function LoginForm({ from }: { from?: string }) {
  const [state, action] = useActionState(loginAction, initialFormState);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="from" value={from ?? "/inicio"} />
      <FormError message={state.message} />
      <TextField
        label="Correo"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="camila@correo.com"
        icon={<Mail className="size-4" />}
        defaultValue={state.values?.email}
        error={state.errors?.email}
      />
      <TextField
        label="Contraseña"
        name="password"
        type="password"
        autoComplete="current-password"
        icon={<Lock className="size-4" />}
        error={state.errors?.password}
      />
      <SubmitButton>Iniciar sesión</SubmitButton>
      <p className="text-ink-500 text-center text-sm">
        ¿No tienes cuenta?{" "}
        <Link href="/registro" className="text-brand-700 font-semibold">
          Regístrate
        </Link>
      </p>
    </form>
  );
}
