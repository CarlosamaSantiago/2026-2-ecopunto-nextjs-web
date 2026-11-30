import { expect, test, type Browser, type Page } from "@playwright/test";

/**
 * 👤 María José — el corazón de la demo, de punta a punta con los 3 roles:
 * Camila agenda → el admin asigna el operador → el operador avanza los estados →
 * Camila ve el seguimiento, recibe la notificación y gana los EcoPuntos.
 */

async function loginAs(browser: Browser, email: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/login");
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill("Ecopunto123");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/inicio$/);
  return page;
}

const balanceOf = async (page: Page) => {
  await page.goto("/recompensas");
  const text = await page.getByRole("region", { name: "Mis EcoPuntos" }).locator("p").nth(1).innerText();
  return Number(text.replace(/\D/g, ""));
};

test("agendar → asignar → En camino → Recogida → Entregada → +EcoPuntos @backend", async ({ browser }) => {
  test.setTimeout(90_000);
  const camila = await loginAs(browser, "camila@ecopunto.co");
  const before = await balanceOf(camila);

  // 1) Camila agenda aceite (50 EcoPuntos)
  await camila.goto("/agendar");
  await camila.getByRole("button", { name: /Aceite/ }).click();
  await camila.getByRole("link", { name: "Continuar" }).click();
  await camila.locator("label:has(input[name=scheduledDate])").last().click();
  await camila.getByText("4:00 – 6:00 p. m.").click();
  await camila.getByRole("button", { name: "Confirmar recolección" }).click();
  await expect(camila).toHaveURL(/\/recolecciones\/[0-9a-f-]{36}/);
  const pickupId = new URL(camila.url()).pathname.split("/").pop()!;

  // 2) El admin asigna al operador
  const admin = await loginAs(browser, "admin@ecopunto.co");
  await admin.goto("/admin/recolecciones?status=SCHEDULED");
  const row = admin.locator(`tr:has(a[href="/recolecciones/${pickupId}"])`);
  await row.getByLabel("Operador").selectOption({ label: "Operador San Fernando" });
  await row.getByRole("button", { name: "Asignar" }).click();
  await expect(admin.getByText("Asignada a Operador San Fernando")).toBeVisible();

  // 3) El operador avanza los estados desde su panel (filtrando las agendadas)
  const operador = await loginAs(browser, "operador@ecopunto.co");
  await operador.goto("/operador");
  // La tarjeta exacta: la que enlaza al seguimiento de ESTA recolección.
  const card = () => operador.locator(`[role=article]:has(a[href="/recolecciones/${pickupId}"])`);
  const openCard = async (status: string) => {
    // toPass reintenta: con 3 workers en paralelo la lista a veces tarda en reflejar el cambio
    await expect(async () => {
      await operador.goto(`/operador?status=${status}`);
      await expect(operador.getByRole("heading", { name: "Recolecciones asignadas" })).toBeVisible();
      await expect(card()).toHaveCount(1, { timeout: 1000 });
    }).toPass({ timeout: 20_000 });
  };
  await operador.getByRole("link", { name: "Agendada", exact: true }).click();
  await expect(operador).toHaveURL(/status=SCHEDULED/);
  await openCard("SCHEDULED");
  await card().getByRole("button", { name: "Marcar: En camino" }).click();
  await expect(operador.getByText("Recolección: En camino")).toBeVisible();

  await openCard("ON_THE_WAY");
  await card().getByRole("button", { name: "Marcar: Recogida" }).click();
  await expect(operador.getByText("Recolección: Recogida")).toBeVisible();

  await openCard("PICKED_UP");
  await card().getByRole("button", { name: "Marcar: Entregada" }).click();
  await operador.getByRole("dialog").getByRole("button", { name: "Sí, entregada" }).click();
  await expect(operador.getByText(/Entregada: \+50 EcoPuntos/)).toBeVisible();

  // 4) Camila ve el seguimiento completo, la notificación y sus EcoPuntos
  await camila.goto(`/recolecciones/${pickupId}`);
  const timeline = camila.getByRole("list", { name: "Seguimiento de la recolección" });
  await expect(timeline.getByText("(completado)")).toHaveCount(4);
  await expect(camila.getByText("Ganaste +50 EcoPuntos")).toBeVisible();
  await camila.goto("/notificaciones");
  await expect(camila.getByText("Tus residuos llegaron a un operador autorizado").first()).toBeVisible();
  await expect.poll(() => balanceOf(camila)).toBe(before + 50);
});

test("un ciudadano no entra al panel del operador @backend", async ({ browser }) => {
  const camila = await loginAs(browser, "camila@ecopunto.co");
  await camila.goto("/operador");
  await expect(camila).toHaveURL(/\/inicio$/);
});
