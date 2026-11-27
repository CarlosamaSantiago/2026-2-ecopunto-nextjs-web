import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Crea tu cuenta</h1>
      <p className="text-ink-500 mb-6 text-sm">Empieza a reciclar bien y gana EcoPuntos.</p>
      <RegisterForm />
    </>
  );
}
