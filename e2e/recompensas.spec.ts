import { expect, test, type Page } from "@playwright/test";

/**
 * 👤 María José — E2E de "Mis recompensas": resumen, canje con confirmación y código,
 * cupón agotado y usuario sin saldo. Los saldos se comparan relativos (antes/después)
 * porque otros tests también mueven los EcoPuntos de Camila.
 */

async function login(page: Page, email: string, password = "Ecopunto123") {
  await page.goto("/login");
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/inicio$/);
}

const balanceOf = async (page: Page) =>
  Number(
    (await page.getByRole("region", { name: "Mis EcoPuntos" }).locator("p").nth(1).innerText()).replace(
      /\D/g,
      "",
    ),
  );

test.describe("recompensas @backend", () => {
  test("Camila ve su saldo, nivel, impacto y canjea un cupón", async ({ page }) => {
    await login(page, "camila@ecopunto.co");
    await page
      .getByRole("navigation", { name: "Navegación principal" })
      .getByRole("link", { name: "Recompensas" })
      .click();

    await expect(page.getByRole("heading", { name: "Tu impacto" })).toBeVisible();
    await expect(page.getByText("Agua protegida")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Historial de EcoPuntos" })).toBeVisible();
    const before = await balanceOf(page);

    // Cupón agotado del seed
    await expect(page.getByRole("button", { name: "Planta nativa para tu casa: no disponible" })).toHaveText(
      "Agotado",
    );

    await page.getByRole("button", { name: "Canjear Bolsa reutilizable EcoPunto" }).click();
    const confirm = page.getByRole("dialog", { name: '¿Canjear "Bolsa reutilizable EcoPunto"?' });
    await expect(confirm).toContainText("Se descontarán 300 EcoPuntos");
    await confirm.getByRole("button", { name: "Sí, canjear" }).click();

    const success = page.getByRole("dialog", { name: "¡Canje exitoso!" });
    await expect(success).toBeVisible();
    const code = await success.getByText(/^ECO-[A-Z0-9]{4}-[A-Z0-9]{4}$/).innerText();
    await success.getByRole("button", { name: "Listo" }).click();

    await expect.poll(() => balanceOf(page)).toBe(before - 300);
    await expect(page.getByRole("region", { name: "Mis EcoPuntos" })).toBeVisible();
    await expect(page.getByText(code)).toBeVisible(); // aparece en "Mis cupones"
  });

  test("un usuario nuevo no tiene saldo para canjear", async ({ page }) => {
    const email = `nuevo${Date.now()}@test.co`;
    await page.goto("/registro");
    await page.getByLabel("Nombre completo").fill("Usuario Nuevo");
    await page.getByLabel("Correo").fill(email);
    await page.getByLabel("Contraseña").fill("Abc12345");
    await page.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(page).toHaveURL(/\/inicio$/);

    await page.goto("/recompensas");
    await expect(page.getByText("Nivel Semilla")).toBeVisible();
    await expect(page.getByText("Te faltan 300 para Brote")).toBeVisible();
    await expect(page.getByRole("button", { name: "Bolsa reutilizable EcoPunto: no disponible" })).toHaveText(
      "Faltan 300",
    );
    await expect(page.getByRole("button", { name: /^Canjear / })).toHaveCount(0);
    await expect(page.getByText("Aún no has canjeado cupones.")).toBeVisible();
  });
});
