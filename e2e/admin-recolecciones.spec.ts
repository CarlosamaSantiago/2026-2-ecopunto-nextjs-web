import { expect, test, type Page } from "@playwright/test";

/**
 * 👤 María José — E2E del panel admin de recolecciones: Camila agenda, el admin la ve
 * en "Agendadas" y le asigna el operador; el seguimiento muestra quién va.
 */

async function login(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill("Ecopunto123");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/inicio$/);
}

test("el admin asigna un operador a una recolección nueva @backend", async ({ browser }) => {
  // 1) Camila agenda para el último día disponible (queda de primera en la lista del admin)
  const camila = await (await browser.newContext()).newPage();
  await login(camila, "camila@ecopunto.co");
  await camila.goto("/agendar");
  await camila.getByRole("button", { name: /Pilas/ }).click();
  await camila.getByRole("link", { name: "Continuar" }).click();
  await camila.locator("label:has(input[name=scheduledDate])").last().click();
  await camila.getByText("2:00 – 4:00 p. m.").click();
  await camila.getByRole("button", { name: "Confirmar recolección" }).click();
  await expect(camila).toHaveURL(/\/recolecciones\/[0-9a-f-]{36}/);
  const pickupId = new URL(camila.url()).pathname.split("/").pop()!;

  // 2) El admin la encuentra filtrando por "Agendada" y asigna el operador
  const admin = await (await browser.newContext()).newPage();
  await login(admin, "admin@ecopunto.co");
  await admin.goto("/admin/recolecciones");
  await admin.getByRole("link", { name: "Agendada", exact: true }).click();
  await expect(admin).toHaveURL(/status=SCHEDULED/);

  const row = admin.locator(`tr:has(a[href="/recolecciones/${pickupId}"])`);
  await row.getByLabel("Operador").selectOption({ label: "Operador San Fernando" });
  await row.getByRole("button", { name: "Asignar" }).click();
  await expect(admin.getByText("Asignada a Operador San Fernando")).toBeVisible();

  // 3) Camila ve quién va a recoger
  await camila.reload();
  await expect(camila.getByText("Reciclador: Operador San Fernando")).toBeVisible();
});

test("validación: asignar sin elegir operador muestra el error @backend", async ({ page }) => {
  await login(page, "admin@ecopunto.co");
  await page.goto("/admin/recolecciones?status=SCHEDULED");
  const row = page.locator("tbody tr").first();
  await row.getByLabel("Operador").selectOption("");
  await row.getByRole("button", { name: "Asignar" }).click();
  await expect(page.getByText("Elige un operador")).toBeVisible();
});
