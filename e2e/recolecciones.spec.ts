import { expect, test, type Page } from "@playwright/test";

// e2e de mis recolecciones y el seguimiento
// reagendar y cancelar se prueban con una recoleccion nueva para no danar las del seed

async function login(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill("Ecopunto123");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/inicio$/);
}

async function agendar(page: Page) {
  await page.goto("/agendar");
  await page.getByRole("button", { name: /Electrónicos/ }).click();
  await page.getByRole("link", { name: "Continuar" }).click();
  await page.locator("label:has(input[name=scheduledDate])").nth(2).click();
  await page.getByText("8:00 – 10:00 a. m.").click();
  await page.getByRole("button", { name: "Confirmar recolección" }).click();
  await expect(page).toHaveURL(/\/recolecciones\/[0-9a-f-]{36}/);
}

test.describe("mis recolecciones @backend", () => {
  test.beforeEach(async ({ page }) => {
    await login(page, "camila@ecopunto.co");
  });

  test("filtra por estado y abre el seguimiento de una entregada", async ({ page }) => {
    await page.goto("/agendar");
    await page.getByRole("link", { name: "Mis recolecciones" }).click();
    await expect(page.getByRole("heading", { name: "Mis recolecciones" })).toBeVisible();

    await page.getByRole("link", { name: "Entregada", exact: true }).click();
    await expect(page).toHaveURL(/status=DELIVERED/);
    await expect(page.getByText("Ganaste +100 EcoPuntos")).toBeVisible();

    // La del seed (+100): el flujo completo puede haber entregado otra (+50)
    await page
      .getByRole("link", { name: /Ver recolección del/ })
      .filter({ hasText: "Ganaste +100 EcoPuntos" })
      .first()
      .click();
    await expect(page.getByRole("heading", { name: "Seguimiento" })).toBeVisible();
    const timeline = page.getByRole("list", { name: "Seguimiento de la recolección" });
    await expect(timeline.getByText("(completado)")).toHaveCount(4);
    // visible: true → Next 16 deja la lista anterior montada pero oculta
    await expect(page.getByText("Ganaste +100 EcoPuntos").filter({ visible: true })).toBeVisible();
    // Entregada: ya no se puede cancelar
    await expect(page.getByRole("button", { name: "Cancelar recolección" })).toHaveCount(0);
  });

  test("reagenda y luego cancela con confirmación", async ({ page }) => {
    await agendar(page);
    await expect(page.getByText("Reciclador: por asignar")).toBeVisible();

    await page.getByRole("button", { name: "Reagendar" }).click();
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.locator("form").getByText("No cambiaste nada")).toBeVisible();

    await page.getByLabel("Nueva franja").selectOption("16:00-18:00");
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByText("Recolección reagendada").first()).toBeVisible();
    // El formulario se cierra solo y el detalle ya muestra la nueva franja
    await expect(page.getByRole("button", { name: "Reagendar" })).toBeVisible();
    await expect(page.getByText("4:00 – 6:00 p. m.").first()).toBeVisible();

    await page.getByRole("button", { name: "Cancelar recolección" }).click();
    const dialog = page.getByRole("dialog", { name: "¿Cancelar la recolección?" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Sí, cancelar" }).click();

    await expect(page.getByText("Recolección cancelada").first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Reagendar" })).toHaveCount(0);
  });

  test("una recolección que no existe muestra not-found", async ({ page }) => {
    await page.goto("/recolecciones/00000000-0000-4000-8000-000000000000");
    await expect(page.getByRole("heading", { name: "Esta página no existe" })).toBeVisible();
  });
});

// usa un ciudadano sin recolecciones que ninguna otra prueba toca:
// con camila fallaba a veces porque el flujo completo, en paralelo, pasa una por "recogida"
test("un filtro sin resultados muestra el estado vacío @backend", async ({ page }) => {
  await login(page, "andres.mejia@correo.co");
  await page.goto("/recolecciones?status=PICKED_UP");
  await expect(page.getByRole("heading", { name: 'No tienes recolecciones "Recogida"' })).toBeVisible();
});
