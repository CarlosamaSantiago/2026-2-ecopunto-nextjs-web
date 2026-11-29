import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Inputs con label + mensaje de error debajo (NUNCA window.alert: lo revisa el profe).
 * Se conectan a FormState.errors: <TextField name="email" error={state.errors?.email} />
 */
interface FieldProps {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  icon?: ReactNode;
}

const inputClass = (error?: string, withIcon?: boolean) =>
  cn(
    "w-full rounded-xl border bg-white px-4 py-3 text-[15px] text-ink-900 placeholder:text-ink-300 transition-colors",
    "focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100",
    error ? "border-danger" : "border-line",
    withIcon && "pl-11",
  );

/** fieldId: id del input (por defecto = name). Pásenlo si hay 2 formularios iguales en la página. */
function FieldWrapper({
  label,
  fieldId,
  error,
  hint,
  children,
}: Omit<FieldProps, "name"> & { fieldId: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-ink-700 text-sm font-semibold">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${fieldId}-error`} role="alert" className="text-danger text-sm">
          {error}
        </p>
      ) : hint ? (
        <p className="text-ink-500 text-xs">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextField({
  label,
  name,
  id,
  error,
  hint,
  icon,
  className,
  ...props
}: FieldProps & ComponentProps<"input">) {
  return (
    <FieldWrapper label={label} fieldId={id ?? name} error={error} hint={hint}>
      <div className="relative">
        {icon && (
          <span className="text-ink-500 pointer-events-none absolute top-1/2 left-4 -translate-y-1/2">
            {icon}
          </span>
        )}
        <input
          id={id ?? name}
          name={name}
          aria-invalid={!!error}
          aria-describedby={error ? `${id ?? name}-error` : undefined}
          className={cn(inputClass(error, !!icon), className)}
          {...props}
        />
      </div>
    </FieldWrapper>
  );
}

export function TextAreaField({
  label,
  name,
  id,
  error,
  hint,
  className,
  ...props
}: FieldProps & ComponentProps<"textarea">) {
  return (
    <FieldWrapper label={label} fieldId={id ?? name} error={error} hint={hint}>
      <textarea
        id={id ?? name}
        name={name}
        aria-invalid={!!error}
        className={cn(inputClass(error), "min-h-24", className)}
        {...props}
      />
    </FieldWrapper>
  );
}

export function SelectField({
  label,
  name,
  id,
  error,
  hint,
  options,
  className,
  ...props
}: FieldProps & ComponentProps<"select"> & { options: { value: string; label: string }[] }) {
  return (
    <FieldWrapper label={label} fieldId={id ?? name} error={error} hint={hint}>
      <select
        id={id ?? name}
        name={name}
        aria-invalid={!!error}
        className={cn(inputClass(error), className)}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldWrapper>
  );
}

/** Mensaje de error general del formulario (ej. "Correo o contraseña incorrectos"). */
export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="border-danger/30 bg-danger-50 text-danger rounded-xl border px-4 py-3 text-sm"
    >
      {message}
    </div>
  );
}
