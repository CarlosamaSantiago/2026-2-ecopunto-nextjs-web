import type { Metadata } from "next";
import { TodoScreen } from "@/components/layout/TodoScreen";

export const metadata: Metadata = { title: "Verificación en dos pasos" };

export default function TwoFactorPage() {
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Verificación en dos pasos</h1>
      <p className="text-ink-500 mb-6 text-sm">Escribe el código de 6 dígitos de tu app autenticadora.</p>
      <TodoScreen
        owner="Santiago"
        figma="(no está en el Figma: seguir el estilo de 01c Iniciar sesión)"
        tasks={[
          "Formulario con un input de 6 dígitos (inputMode numeric) usando verifyTwoFactorAction",
          "Pasar ?from= en un input hidden para volver a donde iba",
          "Mostrar errores con <FormError> y por campo",
        ]}
      />
    </>
  );
}
