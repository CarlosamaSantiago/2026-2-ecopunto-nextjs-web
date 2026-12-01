import { expect, test, type Page } from "@playwright/test";

/**
 * 👤 Joshua — E2E de puntos, direcciones, admin de puntos y entregas del operador.
 * Necesitan el API REST en :4000 con el seed (POST /api/seed): por eso @backend.
 */

const CASA_CAMILA = { latitude: 3.3921, longitude: -76.5458 }; // Limonar

async function login(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill("Ecopunto123");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/inicio$/);
}

test.describe("puntos @backend", () => {
  test.use({ geolocation: CASA_CAMILA, permissions: ["geolocation"] });

  test.beforeEach(async ({ page }) => {
    await login(page, "camila@ecopunto.co");
  });

  test("inicio: recomienda puntos cercanos y filtra por categoría", async ({ page }) => {
    const list = page.locator("section", { has: page.getByRole("heading", { name: "Puntos cercanos" }) });
    await expect(list.getByRole("link", { name: /Ver / }).first()).toBeVisible();

    await page.getByRole("button", { name: "Aceite", exact: true }).click();
    await expect(list.getByRole("link", { name: "Ver Aceite Limpio Limonar" })).toBeVisible();
    // Con aceite elegido no debe aparecer un punto que solo recibe electrónicos
    await expect(list.getByRole("link", { name: "Ver Reciclatón Cosmocentro" })).toHaveCount(0);
  });

  test("buscar por barrio y abrir el detalle", async ({ page }) => {
    await page.goto("/buscar");
    await expect(page.getByRole("heading", { name: "¿Cómo entregar cada residuo?" })).toBeVisible();

    await page.getByLabel("Buscar puntos").fill("San Fernando");
    await expect(page).toHaveURL(/search=San\+Fernando/);
    await page.getByRole("link", { name: "Ver EcoAcopio San Fernando" }).click();

    await expect(page.getByRole("heading", { name: "EcoAcopio San Fernando" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Qué recibe" })).toBeVisible();
    await expect(page.getByText("Aceite de cocina usado").first()).toBeVisible();

    await page.getByRole("button", { name: "¿Qué significa Verificado?" }).click();
    await expect(page.getByRole("dialog", { name: "¿Qué significa Verificado?" })).toBeVisible();
    await page.getByRole("button", { name: "Entendido" }).click();

    await page.getByRole("link", { name: "Cómo llegar" }).click();
    await expect(page.getByRole("link", { name: "Abrir en Google Maps" })).toHaveAttribute(
      "href",
      /google\.com\/maps\/dir/,
    );
  });

  test("buscar sin resultados muestra el estado vacío", async ({ page }) => {
    await page.goto("/buscar?search=zzzz-no-existe");
    await expect(page.getByRole("heading", { name: "Sin resultados" })).toBeVisible();
  });

  test("todos los puntos: paginación y filtro de verificados", async ({ page }) => {
    await page.goto("/puntos");
    await expect(page.getByText("Página 1 de 2")).toBeVisible();
    await page.getByRole("link", { name: "Siguiente" }).click();
    await expect(page.getByText("Página 2 de 2")).toBeVisible();

    await page.getByRole("switch", { name: "Solo verificados" }).click();
    await expect(page).toHaveURL(/verified=true/);
    await expect(page.getByText("Sin verificar")).toHaveCount(0);
  });

  test("mis direcciones: crear, marcar predeterminada y eliminar", async ({ page }) => {
    const label = `Abuela ${Date.now() % 10000}`;
    await page.goto("/perfil/direcciones");
    await page.getByRole("button", { name: "Agregar dirección" }).click();

    // validación en español sin llamar al API
    await page.getByRole("button", { name: "Agregar", exact: true }).click();
    await expect(page.locator("form").getByText("Escribe la dirección completa")).toBeVisible();

    await page.getByLabel("Nombre").fill(label);
    await page.getByLabel("Dirección", { exact: true }).fill("Cl. 70 # 1-10");
    await page.getByRole("button", { name: "Agregar", exact: true }).click();
    await expect(page.getByText("Dirección agregada")).toBeVisible();
    await expect(page.getByRole("heading", { name: label })).toBeVisible();

    await page.getByRole("button", { name: `Marcar ${label} como predeterminada` }).click();
    await expect(page.getByText("Dirección predeterminada actualizada")).toBeVisible();

    await page.getByRole("button", { name: `Eliminar ${label}` }).click();
    await page.getByRole("button", { name: "Sí, eliminar" }).click();
    await expect(page.getByText("Dirección eliminada")).toBeVisible();
    await expect(page.getByRole("heading", { name: label })).toHaveCount(0);
  });
});

test.describe("admin de puntos @backend", () => {
  test("crea, edita, da el sello y elimina un punto", async ({ page }) => {
    const name = `Punto E2E ${Date.now() % 100000}`;
    await login(page, "admin@ecopunto.co");
    await page.goto("/admin/puntos");
    await page.getByRole("link", { name: "Nuevo punto" }).click();

    // Validación: sin datos
    await page.getByRole("button", { name: "Crear punto" }).click();
    await expect(page.locator("form").getByText("Elige al menos una categoría")).toBeVisible();

    await page.getByLabel("Nombre").fill(name);
    await page.getByLabel("Dirección", { exact: true }).fill("Cl. 1 # 1-1");
    await page.getByLabel("Barrio").fill("Prueba");
    await page.getByLabel("Latitud").fill("3.4");
    await page.getByLabel("Longitud").fill("-76.53");
    await page.getByRole("checkbox", { name: "Pilas" }).check();
    await page.getByRole("button", { name: "Crear punto" }).click();

    await expect(page).toHaveURL(/\/admin\/puntos$/);
    await expect(page.getByText("Punto creado")).toBeVisible();

    await page.getByLabel("Buscar").fill(name);
    await page.getByRole("button", { name: "Buscar" }).click();
    await page.getByRole("link", { name: `Editar ${name}` }).click();

    await page.getByLabel("Barrio").fill("Barrio editado");
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByText("Punto actualizado")).toBeVisible();

    await page.getByRole("button", { name: "Dar sello" }).click();
    await expect(page.getByText("Sello de verificado otorgado")).toBeVisible();
    await expect(page.getByRole("button", { name: "Quitar sello" })).toBeVisible();

    await page.getByRole("button", { name: "Eliminar" }).click();
    await page.getByRole("button", { name: "Sí, eliminar" }).click();
    await expect(page).toHaveURL(/\/admin\/puntos$/);
    await expect(page.getByText("Punto eliminado")).toBeVisible();
  });
});

test.describe("operador @backend", () => {
  test("registra una entrega y ve los EcoPuntos otorgados", async ({ page }) => {
    await login(page, "operador@ecopunto.co");
    await page.goto("/operador/entregas");
    await page.getByLabel("Punto").selectOption({ label: "EcoAcopio San Fernando · San Fernando" });
    await page.getByLabel("Correo del ciudadano").fill("camila@ecopunto.co");
    await page.getByLabel("Qué entregó").selectOption({ label: "Pilas (+50 EcoPuntos)" });
    await page.getByLabel("Cantidad").fill("3");
    await page.getByRole("button", { name: "Registrar entrega" }).click();
    await expect(page.getByRole("status").filter({ hasText: "+50 EcoPuntos" })).toBeVisible();
  });

  test("un punto que no opera muestra el error del API", async ({ page }) => {
    await login(page, "operador@ecopunto.co");
    await page.goto("/operador/entregas");
    await page.getByLabel("Punto").selectOption({ label: "Punto Verde Unicentro · Ciudad Jardín" });
    await page.getByLabel("Correo del ciudadano").fill("camila@ecopunto.co");
    await page.getByLabel("Cantidad").fill("1");
    await page.getByRole("button", { name: "Registrar entrega" }).click();
    await expect(page.locator("form").getByText("Solo puedes gestionar el punto que operas")).toBeVisible();
  });
});
