"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Lock, Mail, User } from "lucide-react";
import { registerAction } from "@/app/(auth)/actions";
import { FormError, TextField } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { initialFormState } from "@/lib/form-state";

export function RegisterForm() {
  const [state, action] = useActionState(registerAction, initialFormState);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormError message={state.message} />
      <TextField
        label="Nombre completo"
        name="fullName"
        autoComplete="name"
        icon={<User className="size-4" />}
        defaultValue={state.values?.fullName}
        error={state.errors?.fullName}
      />
      <TextField
        label="Correo"
        name="email"
        type="email"
        autoComplete="email"
        icon={<Mail className="size-4" />}
        defaultValue={state.values?.email}
        error={state.errors?.email}
      />
      <TextField
        label="Contraseña"
        name="password"
        type="password"
        autoComplete="new-password"
        hint="Mínimo 8 caracteres, con mayúscula, minúscula y número"
        icon={<Lock className="size-4" />}
        error={state.errors?.password}
      />
      <SubmitButton>Crear cuenta</SubmitButton>
      <p className="text-ink-500 text-center text-sm">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="text-brand-700 font-semibold">
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}
