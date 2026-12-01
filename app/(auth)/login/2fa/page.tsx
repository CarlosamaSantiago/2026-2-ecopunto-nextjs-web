import type { Metadata } from "next";
import { Suspense } from "react";
import { TwoFactorForm } from "@/components/auth/TwoFactorForm";
import { Skeleton } from "@/components/ui/Spinner";

export const metadata: Metadata = { title: "Verificación en dos pasos" };

async function TwoFactorWithRedirect({ searchParams }: Pick<PageProps<"/login/2fa">, "searchParams">) {
  const { from } = await searchParams;
  return <TwoFactorForm from={typeof from === "string" ? from : undefined} />;
}

/** 👤 Santiago — segundo paso del login cuando el usuario tiene 2FA activo. */
export default function TwoFactorPage({ searchParams }: PageProps<"/login/2fa">) {
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Verificación en dos pasos</h1>
      <p className="text-ink-500 mb-6 text-sm">
        Abre tu app autenticadora (Google Authenticator, Authy…) y escribe el código de 6 dígitos de EcoPunto.
      </p>
      <Suspense fallback={<Skeleton className="h-56" />}>
        <TwoFactorWithRedirect searchParams={searchParams} />
      </Suspense>
    </>
  );
}
