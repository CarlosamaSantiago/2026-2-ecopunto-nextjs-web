/**
 * Forma estándar de lo que devuelve una Server Action usada con useActionState.
 *
 *   const [state, action, pending] = useActionState(miAction, initialFormState)
 *
 * - ok:      true si salió bien (el componente muestra un toast de éxito)
 * - message: mensaje general (error del API o de éxito)
 * - errors:  errores por campo { email: "Escribe un correo válido" }
 * - values:  lo que escribió el usuario, para no borrarle el formulario
 */
export interface FormState {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
}

export const initialFormState: FormState = {};
