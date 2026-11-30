import { expect, test, type Page } from "@playwright/test";

/**
 * 👤 María José — E2E del flujo "Agendar recolección" (paso 1 → paso 2 → seguimiento).
 * Necesitan el API REST en :4000 con el seed (POST /api/seed): por eso @backend.
 */

async function login(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill("Ecopunto123");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/inicio$/);
}

test.describe("agendar recolección @backend", () => {
  test.beforeEach(async ({ page }) => {
    await login(page, "camila@ecopunto.co");
  });

  test("paso 1 → paso 2 → confirma y llega al seguimiento", async ({ page }) => {
    await page
      .getByRole("navigation", { name: "Navegación principal" })
      .getByRole("link", { name: "Agendar" })
      .click();
    await expect(page.getByText("Paso 1 de 2")).toBeVisible();
    await expect(page.getByRole("button", { name: "Continuar" })).toBeDisabled();

    await page.getByRole("button", { name: /Pilas/ }).click();
    await page.getByRole("button", { name: /Aceite/ }).click();
    await page.getByRole("button", { name: "2-3 bolsas" }).click();
    await expect(page.getByText("Ganarás +100 EcoPuntos")).toBeVisible();
    await page.getByRole("link", { name: "Continuar" }).click();

    await expect(page).toHaveURL(/\/agendar\/fecha$/);
    await expect(page.getByText("Paso 2 de 2")).toBeVisible();
    // El borrador sobrevive a una recarga (Zustand + sessionStorage)
    await page.reload();
    await expect(page.getByText(/· 2-3 bolsas/)).toBeVisible();

    await page.locator("label:has(input[name=scheduledDate])").nth(1).click();
    await page.getByText("10:00 – 12:00 m.").click();
    await page.getByLabel("Indicaciones para el reciclador (opcional)").fill("Timbre del 502");
    await page.getByRole("button", { name: "Confirmar recolección" }).click();

    await expect(page).toHaveURL(/\/recolecciones\/[0-9a-f-]{36}\?agendada=1$/);
    await expect(page.getByText("¡Recolección agendada!").first()).toBeVisible();

    // reset() del borrador: el paso 1 vuelve a empezar vacío
    await page.goto("/agendar");
    await expect(page.getByRole("button", { name: "Continuar" })).toBeDisabled();
  });

  test("valida en español sin llamar al API", async ({ page }) => {
    await page.goto("/agendar");
    await page.getByRole("button", { name: /Electrónicos/ }).click();
    await page.getByRole("link", { name: "Continuar" }).click();

    await page.getByRole("button", { name: "Confirmar recolección" }).click();
    const form = page.locator("form");
    await expect(form.getByText("Elige el día")).toBeVisible();
    await expect(form.getByText("Elige la franja")).toBeVisible();
  });

  test("sin borrador, el paso 2 pide volver al paso 1", async ({ page }) => {
    await page.goto("/agendar/fecha");
    await expect(page.getByRole("heading", { name: "Primero elige qué vas a entregar" })).toBeVisible();
    await page.getByRole("link", { name: "Ir al paso 1" }).click();
    await expect(page).toHaveURL(/\/agendar$/);
  });
});

test("un admin no puede agendar (autorización) @backend", async ({ page }) => {
  await login(page, "admin@ecopunto.co");
  await page.goto("/agendar");
  await expect(
    page.getByRole("heading", { name: "Solo los ciudadanos agendan recolecciones" }),
  ).toBeVisible();
});
