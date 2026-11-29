"use client";

import { useActionState } from "react";
import { Phone, User } from "lucide-react";
import { updateProfileAction } from "@/app/(app)/perfil/actions";
import { FormError, TextField } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useActionToast } from "@/components/ui/useActionToast";
import type { FormState } from "@/lib/form-state";

/** 👤 Santiago — Editar nombre y teléfono. El correo no se cambia (es el usuario de login). */
export function ProfileForm({
  fullName,
  phone,
  email,
}: {
  fullName: string;
  phone: string | null;
  email: string;
}) {
  const initial: FormState = { values: { fullName, phone: phone ?? "" } };
  const [state, action] = useActionState(updateProfileAction, initial);
  useActionToast(state);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {!state.ok && <FormError message={state.message} />}
      <TextField
        label="Nombre completo"
        name="fullName"
        autoComplete="name"
        icon={<User className="size-4" />}
        defaultValue={state.values?.fullName}
        error={state.errors?.fullName}
        key={`name-${state.values?.fullName}`}
      />
      <TextField
        label="Teléfono (opcional)"
        name="phone"
        type="tel"
        autoComplete="tel"
        placeholder="+57 300 000 0000"
        hint="Lo usa el reciclador si necesita contactarte en una recolección"
        icon={<Phone className="size-4" />}
        defaultValue={state.values?.phone}
        error={state.errors?.phone}
        key={`phone-${state.values?.phone}`}
      />
      <TextField
        label="Correo"
        name="email"
        value={email}
        disabled
        readOnly
        hint="El correo no se puede cambiar"
      />
      <SubmitButton>Guardar cambios</SubmitButton>
    </form>
  );
}
