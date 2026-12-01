import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { Skeleton } from "@/components/ui/Spinner";

export const metadata: Metadata = { title: "Iniciar sesión" };

async function LoginWithRedirect({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { from, motivo } = await searchParams;
  return (
    <>
      {motivo === "sesion" && (
        <p role="status" className="bg-sand text-ink-700 mb-4 rounded-xl px-4 py-3 text-sm">
          Tu sesión expiró. Inicia sesión de nuevo.
        </p>
      )}
      <LoginForm from={typeof from === "string" ? from : undefined} />
    </>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Hola de nuevo</h1>
      <p className="text-ink-500 mb-6 text-sm">Inicia sesión para encontrar tu punto más cercano.</p>
      <Suspense fallback={<Skeleton className="h-72" />}>
        <LoginWithRedirect searchParams={searchParams} />
      </Suspense>
    </>
  );
}
