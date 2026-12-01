"use client";

import { useActionState } from "react";
import { KeyRound, ShieldCheck, ShieldOff } from "lucide-react";
import {
  disableTwoFactorAction,
  enableTwoFactorAction,
  startTwoFactorSetupAction,
  type TwoFactorSetupState,
} from "@/app/(app)/perfil/actions";
import { Badge, Card } from "@/components/ui/Card";
import { FormError, TextField } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useActionToast } from "@/components/ui/useActionToast";
import { initialFormState, type FormState } from "@/lib/form-state";

/**
 * 👤 Santiago — Activar / desactivar la verificación en dos pasos.
 *  Apagado:  [Activar] -> QR + secreto -> código -> activo
 *  Activo:   código -> desactivado
 *
 * Los estados viven AQUÍ (y no en cada hijo) para que el toast de éxito se vea
 * aunque, al cambiar `enabled`, se desmonte el formulario que lo disparó.
 */
export function TwoFactorSettings({ enabled }: { enabled: boolean }) {
  const [enableState, enableAction] = useActionState(enableTwoFactorAction, initialFormState);
  const [disableState, disableAction] = useActionState(disableTwoFactorAction, initialFormState);
  useActionToast(enableState);
  useActionToast(disableState);

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Verificación en dos pasos</h2>
        {enabled ? (
          <Badge tone="brand">
            <ShieldCheck className="size-3.5" aria-hidden /> Activa
          </Badge>
        ) : (
          <Badge tone="neutral">
            <ShieldOff className="size-3.5" aria-hidden /> Desactivada
          </Badge>
        )}
      </div>

      {enabled ? (
        <DisableForm state={disableState} action={disableAction} />
      ) : (
        // key: si lo desactivan y vuelven a activar, se pide un QR nuevo
        <EnableFlow key={disableState.ok ? "again" : "first"} state={enableState} action={enableAction} />
      )}
    </Card>
  );
}

function CodeField({ error }: { error?: string }) {
  return (
    <TextField
      label="Código de 6 dígitos"
      name="code"
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={7}
      placeholder="123456"
      className="tracking-[0.4em]"
      icon={<KeyRound className="size-4" />}
      error={error}
    />
  );
}

type FormAction = (payload: FormData) => void;

function EnableFlow({ state, action }: { state: FormState; action: FormAction }) {
  // Formulario (no onClick): funciona aunque React aún no haya cargado.
  const [setupState, setupAction] = useActionState<TwoFactorSetupState>(startTwoFactorSetupAction, {});
  const setup = setupState.setup;

  if (!setup) {
    return (
      <form action={setupAction} className="flex flex-col gap-4">
        <p className="text-ink-500 text-sm">
          Además de tu contraseña, te pediremos un código de tu celular al iniciar sesión. Así nadie puede
          entrar aunque conozca tu clave.
        </p>
        <FormError message={setupState.message} />
        <SubmitButton size="md" icon={<ShieldCheck className="size-4" />}>
          Activar verificación en dos pasos
        </SubmitButton>
      </form>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <ol className="text-ink-700 list-decimal space-y-1 pl-5 text-sm">
        <li>Abre Google Authenticator o Authy y escanea este código.</li>
        <li>Escribe el código de 6 dígitos que aparece para EcoPunto.</li>
      </ol>
      {/* data URL generada por el backend: next/image no aporta nada aquí */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={setup.qrCodeDataUrl}
        alt="Código QR para configurar la verificación en dos pasos"
        className="border-line mx-auto size-48 rounded-xl border bg-white p-2"
      />
      <p className="text-ink-500 text-center text-xs">
        ¿No puedes escanear? Escribe esta clave:{" "}
        <code className="bg-sand text-ink-900 rounded px-1.5 py-0.5 font-mono break-all">{setup.secret}</code>
      </p>
      {!state.ok && <FormError message={state.message} />}
      <CodeField error={state.errors?.code} />
      <SubmitButton>Confirmar y activar</SubmitButton>
    </form>
  );
}

function DisableForm({ state, action }: { state: FormState; action: FormAction }) {
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <p className="text-ink-500 text-sm">
        Tu cuenta pide un código de tu app autenticadora al iniciar sesión. Para desactivarla, confirma con un
        código actual.
      </p>
      {!state.ok && <FormError message={state.message} />}
      <CodeField error={state.errors?.code} />
      <SubmitButton variant="secondary">Desactivar verificación en dos pasos</SubmitButton>
    </form>
  );
}
