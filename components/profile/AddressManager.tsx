"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { Home, MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";
import {
  deleteAddressAction,
  saveAddressAction,
  setDefaultAddressAction,
} from "@/app/(app)/perfil/direcciones/actions";
import { Button } from "@/components/ui/Button";
import { Badge, Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormError, TextField } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useActionToast } from "@/components/ui/useActionToast";
import { initialFormState, type FormState } from "@/lib/form-state";
import type { Address } from "@/types/api";

/**
 * 👤 Joshua — Mis direcciones (Figma: Overlay · Hoja · Mis direcciones).
 * Lista + formulario (crear / editar) + predeterminada + eliminar con ConfirmDialog.
 */
export function AddressManager({ addresses }: { addresses: Address[] }) {
  // null = formulario cerrado · "new" = crear · Address = editar
  const [editing, setEditing] = useState<Address | "new" | null>(addresses.length === 0 ? "new" : null);
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<FormState>) =>
    startTransition(async () => {
      const res = await action();
      if (res.ok) toast.success(res.message);
      else toast.error(res.message ?? "No pudimos completar la acción");
    });

  return (
    <div className="flex flex-col gap-4">
      {addresses.length === 0 && editing === null && (
        <EmptyState
          title="Aún no tienes direcciones"
          description="Agrega una para agendar recolecciones a domicilio."
        />
      )}

      <ul className="grid gap-3 md:grid-cols-2" aria-busy={pending}>
        {addresses.map((a) => (
          <li key={a.id}>
            <Card className="flex items-start gap-3">
              <span className="bg-brand-50 text-brand-700 grid size-10 shrink-0 place-items-center rounded-full">
                {a.isDefault ? (
                  <Home className="size-5" aria-hidden />
                ) : (
                  <MapPin className="size-5" aria-hidden />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">{a.label}</h3>
                  {a.isDefault && <Badge>Predeterminada</Badge>}
                </div>
                <p className="text-ink-500 text-sm">
                  {a.line}
                  {a.neighborhood ? ` · ${a.neighborhood}` : ""}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {!a.isDefault && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Star className="size-4" aria-hidden />}
                      onClick={() => run(() => setDefaultAddressAction(a.id))}
                      aria-label={`Marcar ${a.label} como predeterminada`}
                    >
                      Predeterminada
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<Pencil className="size-4" aria-hidden />}
                    onClick={() => setEditing(a)}
                    aria-label={`Editar ${a.label}`}
                  >
                    Editar
                  </Button>
                  <ConfirmDialog
                    title={`¿Eliminar "${a.label}"?`}
                    description={
                      a.isDefault
                        ? "Es tu dirección predeterminada: otra pasará a serlo."
                        : "Esta acción no se puede deshacer."
                    }
                    confirmLabel="Sí, eliminar"
                    onConfirm={() => run(() => deleteAddressAction(a.id))}
                    trigger={(open) => (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-danger hover:bg-danger-50"
                        icon={<Trash2 className="size-4" aria-hidden />}
                        onClick={open}
                        aria-label={`Eliminar ${a.label}`}
                      >
                        Eliminar
                      </Button>
                    )}
                  />
                </div>
              </div>
            </Card>
          </li>
        ))}
      </ul>

      {editing ? (
        <AddressForm
          key={editing === "new" ? "new" : editing.id}
          address={editing === "new" ? null : editing}
          isFirst={addresses.length === 0}
          onDone={() => setEditing(null)}
        />
      ) : (
        <Button
          variant="secondary"
          icon={<Plus className="size-4" aria-hidden />}
          onClick={() => setEditing("new")}
        >
          Agregar dirección
        </Button>
      )}
    </div>
  );
}

function AddressForm({
  address,
  isFirst,
  onDone,
}: {
  address: Address | null;
  isFirst: boolean;
  onDone: () => void;
}) {
  const [state, action] = useActionState(saveAddressAction, initialFormState);
  useActionToast(state);

  useEffect(() => {
    if (state.ok) onDone();
  }, [state, onDone]);

  const value = (k: "label" | "line" | "neighborhood") => state.values?.[k] ?? address?.[k] ?? "";

  return (
    <Card>
      <h2 className="mb-4 text-lg font-semibold">
        {address ? `Editar "${address.label}"` : "Nueva dirección"}
      </h2>
      <form action={action} className="flex flex-col gap-4" noValidate>
        {address && <input type="hidden" name="id" value={address.id} />}
        <FormError message={state.ok ? undefined : state.message} />
        <TextField
          label="Nombre"
          name="label"
          placeholder="Casa, Trabajo…"
          defaultValue={value("label")}
          error={state.errors?.label}
        />
        <TextField
          label="Dirección"
          name="line"
          placeholder="Cl. 13 # 66-40, apto 502"
          defaultValue={value("line")}
          error={state.errors?.line}
        />
        <TextField
          label="Barrio (opcional)"
          name="neighborhood"
          placeholder="Limonar"
          defaultValue={value("neighborhood")}
          error={state.errors?.neighborhood}
        />
        {!address?.isDefault && (
          <label className="text-ink-700 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="isDefault"
              defaultChecked={isFirst}
              className="accent-brand-700 size-4"
            />
            Usar como dirección predeterminada
          </label>
        )}
        <div className="flex gap-2">
          {!isFirst && (
            <Button type="button" variant="ghost" onClick={onDone}>
              Cancelar
            </Button>
          )}
          <SubmitButton size="md" className="flex-1">
            {address ? "Guardar cambios" : "Agregar"}
          </SubmitButton>
        </div>
      </form>
    </Card>
  );
}
