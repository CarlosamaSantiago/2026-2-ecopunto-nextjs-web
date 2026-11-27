import { getSessionUser } from "@/lib/session";
import { SessionSync } from "./SessionSync";

/**
 * Componente de SERVIDOR: lee la cookie y pasa el usuario al store de Zustand.
 * Con cacheComponents, leer cookies exige estar dentro de <Suspense>:
 * los layouts ya lo envuelven, no lo saquen de ahí.
 */
export async function SessionLoader() {
  const user = await getSessionUser();
  return <SessionSync user={user} />;
}
