import { expect, test, type Page } from "@playwright/test";

/** 👤 María José — E2E del CRUD de cupones en el panel admin (listar, crear, editar, eliminar). */

async function login(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill("Ecopunto123");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/inicio$/);
}

test.describe("admin de cupones @backend", () => {
  test("crea, edita y elimina un cupón", async ({ page }) => {
    const title = `Helado ${Date.now() % 100000}`;
    await login(page, "admin@ecopunto.co");
    await page.goto("/admin");
    await page
      .getByRole("navigation", { name: "Administración" })
      .getByRole("link", { name: "Recompensas" })
      .click();
    await expect(page.getByRole("heading", { name: "Recompensas" })).toBeVisible();
    await expect(page.getByText(/Página 1 de \d+/)).toBeVisible();

    // Crear: primero la validación en español
    await page.getByRole("link", { name: "Nuevo cupón" }).click();
    await page.getByRole("button", { name: "Crear cupón" }).click();
    const form = page.locator("form");
    await expect(form.getByText("El título debe tener al menos 3 letras")).toBeVisible();
    await expect(form.getByText("Escribe el costo")).toBeVisible();

    await page.getByLabel("Título").fill(title);
    await page.getByLabel("Costo en EcoPuntos").fill("1");
    await page.getByLabel("Stock (vacío = ilimitado)").fill("5");
    await page.getByLabel("Ícono").selectOption("coffee");
    await page.getByRole("button", { name: "Crear cupón" }).click();

    await expect(page).toHaveURL(/\/admin\/recompensas$/);
    await expect(page.getByText("Cupón creado")).toBeVisible();
    // Costo 1: es el más barato, queda de primero en la página 1
    const row = page.getByRole("row", { name: new RegExp(title) });
    await expect(row).toContainText("5");

    // Editar
    await row.getByRole("link", { name: `Editar ${title}` }).click();
    // getByRole ignora elementos ocultos: Next 16 deja montada (oculta) la página anterior.
    await page.getByRole("textbox", { name: "Stock (vacío = ilimitado)" }).fill("");
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByText("Cupón actualizado")).toBeVisible();
    await page.getByRole("link", { name: "Volver", exact: true }).click();
    await expect(page.getByRole("row", { name: new RegExp(title) })).toContainText("Ilimitado");

    // Eliminar con confirmación
    await page.getByRole("button", { name: `Eliminar ${title}` }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Sí, eliminar" }).click();
    await expect(page.getByText("Cupón eliminado")).toBeVisible();
    await expect(page.getByRole("row", { name: new RegExp(title) })).toHaveCount(0);
  });

  test("un ciudadano no entra al panel de cupones", async ({ page }) => {
    await login(page, "camila@ecopunto.co");
    await page.goto("/admin/recompensas");
    await expect(page).toHaveURL(/\/inicio$/);
  });
});
