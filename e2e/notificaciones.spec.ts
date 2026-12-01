import { expect, test, type Page } from "@playwright/test";

// e2e de la campanita y la pantalla de notificaciones

async function login(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill("Ecopunto123");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/inicio$/);
}

test.describe("notificaciones @backend", () => {
  test("la campana avisa, se marcan todas como leídas y una lleva al seguimiento", async ({ page }) => {
    await login(page, "camila@ecopunto.co");

    // El seed deja una notificación sin leer: la campana tiene punto naranja
    await page.getByRole("link", { name: /Notificaciones \(\d+ sin leer\)/ }).click();
    await expect(page).toHaveURL(/\/notificaciones$/);
    await expect(page.getByRole("heading", { name: "Notificaciones" })).toBeVisible();
    const unread = page.getByRole("button", { name: /^Sin leer: / }).first();
    const title = (await unread.getAttribute("aria-label"))!.replace("Sin leer: ", "");

    await page.getByRole("button", { name: "Marcar todas como leídas" }).click();
    await expect(page.getByText("Todas las notificaciones quedaron leídas")).toBeVisible();
    // La que estaba sin leer ahora aparece leída (sin el prefijo "Sin leer:")
    await expect(page.getByRole("button", { name: title, exact: true }).first()).toBeVisible();

    // la campana sigue en el inicio (puede tener punto otra vez si otra prueba
    // en paralelo le creo una notificacion nueva a camila)
    await page.goto("/inicio");
    await expect(page.getByRole("link", { name: /^Notificaciones/ })).toBeVisible();

    // Tocar una notificación de asignación lleva a esa recolección
    // (.first(): otros tests también asignan operadores y crean más de estas)
    await page.goto("/notificaciones");
    await page.getByRole("button", { name: "Ya tienes reciclador asignado" }).first().click();
    await expect(page).toHaveURL(/\/recolecciones\/[0-9a-f-]{36}$/);
    await expect(page.getByRole("heading", { name: "Seguimiento" })).toBeVisible();
  });
});
