/**
 * Antes de los E2E: si el API está arriba, recarga el seed UNA sola vez
 * (así todos los specs @backend arrancan con los mismos datos).
 * Si el API no está, no falla: los tests sin @backend igual corren.
 */
export default async function globalSetup() {
  const api = process.env.API_URL ?? "http://localhost:4000/api";
  try {
    const res = await fetch(`${api}/seed`, { method: "POST" });
    console.log(res.ok ? `🌱 Seed ejecutado en ${api}` : `⚠️ Seed respondió ${res.status}`);
  } catch {
    console.log(`⚠️ API no disponible en ${api}: solo tendrán sentido los tests sin @backend`);
  }
}
