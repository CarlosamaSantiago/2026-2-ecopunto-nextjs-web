"use client";

import { useActionState } from "react";
import { updateUserRolesAction } from "@/app/(admin)/admin/actions";
import { FormError } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useActionToast } from "@/components/ui/useActionToast";
import { initialFormState } from "@/lib/form-state";
import { ROLE_LABEL, ROLE_OPTIONS } from "@/lib/validation/profile.schema";
import type { Role } from "@/types/api";

const DESCRIPTION: Record<Role, string> = {
  citizen: "Busca puntos, agenda recolecciones y canjea EcoPuntos",
  operator: "Opera un punto: registra entregas y avanza recolecciones",
  admin: "Administra usuarios, puntos, categorías y cupones",
};

/**
 * 👤 Santiago — Asignar roles (el "mecanismo de administración" que pide el taller).
 * isSelf: un admin no puede quitarse su propio rol admin (el backend también lo valida).
 */
export function UserRolesForm({ userId, roles, isSelf }: { userId: string; roles: Role[]; isSelf: boolean }) {
  const [state, action] = useActionState(updateUserRolesAction.bind(null, userId), initialFormState);
  useActionToast(state);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <fieldset className="flex flex-col gap-2">
        <legend className="text-ink-700 mb-2 text-sm font-semibold">Roles</legend>
        {ROLE_OPTIONS.map((role) => {
          const locked = isSelf && role === "admin";
          return (
            <label
              key={role}
              className="border-line has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50 flex cursor-pointer items-start gap-3 rounded-xl border bg-white p-3"
            >
              <input
                type="checkbox"
                name="roles"
                value={role}
                defaultChecked={roles.includes(role)}
                disabled={locked}
                className="accent-brand-700 mt-1 size-4"
              />
              {/* un checkbox disabled no se envía: lo mandamos oculto para no perder el rol */}
              {locked && <input type="hidden" name="roles" value="admin" />}
              <span>
                <span className="font-semibold">{ROLE_LABEL[role]}</span>
                <span className="text-ink-500 block text-xs">
                  {locked ? "No puedes quitarte tu propio rol de administrador" : DESCRIPTION[role]}
                </span>
              </span>
            </label>
          );
        })}
      </fieldset>
      {state.errors?.roles && (
        <p role="alert" className="text-danger text-sm">
          {state.errors.roles}
        </p>
      )}
      {!state.ok && <FormError message={state.message} />}
      <SubmitButton size="md" fullWidth={false} className="self-start">
        Guardar roles
      </SubmitButton>
    </form>
  );
}
