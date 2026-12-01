import { expect, test } from "@playwright/test";

/**
 * 👤 Santiago — E2E de autenticación y protección de rutas.
 * Cada integrante crea e2e/<su-modulo>.spec.ts con sus flujos.
 */

test.describe("sin backend", () => {
  test("la bienvenida lleva al registro", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "EcoPunto" })).toBeVisible();
    await page.getByRole("link", { name: "Comenzar" }).click();
    await expect(page).toHaveURL(/\/registro$/);
  });

  test("una ruta privada sin sesión redirige al login con ?from", async ({ page }) => {
    await page.goto("/recompensas");
    await expect(page).toHaveURL(/\/login\?from=%2Frecompensas/);
  });

  test("las rutas de admin también están protegidas", async ({ page }) => {
    await page.goto("/admin/usuarios");
    await expect(page).toHaveURL(/\/login/);
  });

  test("el registro valida en español sin llamar al API", async ({ page }) => {
    await page.goto("/registro");
    await page.getByLabel("Nombre completo").fill("Ca");
    await page.getByLabel("Correo").fill("malo");
    await page.getByLabel("Contraseña").fill("abc");
    await page.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(page.getByText("Escribe un correo válido")).toBeVisible();
    await expect(page.getByText("Mínimo 8 caracteres")).toBeVisible();
  });
});

test.describe("con backend @backend", () => {
  // usa a sara y no a camila: cerrar sesion invalida todos los tokens del usuario
  // y tumbaria a las otras pruebas que corren en paralelo con camila
  test("login → inicio → perfil → cerrar sesión", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Correo").fill("sara.quintero@correo.co");
    await page.getByLabel("Contraseña").fill("Ecopunto123");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();

    await expect(page).toHaveURL(/\/inicio$/);
    await expect(page.getByRole("heading", { name: "Hola, Sara" })).toBeVisible();

    await page.getByRole("link", { name: "Perfil" }).click();
    await expect(page.getByText("sara.quintero@correo.co")).toBeVisible();
    // UI por rol: un citizen no ve el panel admin
    await expect(page.getByText("Panel de administración")).toHaveCount(0);

    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("login con clave incorrecta muestra el error del API", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Correo").fill("camila@ecopunto.co");
    await page.getByLabel("Contraseña").fill("incorrecta");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    // Ojo: Next tiene su propio role="alert" (route announcer); buscamos dentro del form.
    await expect(page.locator("form").getByRole("alert")).toContainText("Correo o contraseña incorrectos");
  });

  test("un citizen no puede entrar a /admin", async ({ page }) => {
    await page.goto("/login?from=/admin");
    await page.getByLabel("Correo").fill("camila@ecopunto.co");
    await page.getByLabel("Contraseña").fill("Ecopunto123");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page).toHaveURL(/\/inicio$/);
  });

  test("si el API ya no acepta el token, se cierra la sesión y vuelve al login", async ({
    page,
    request,
    context,
  }) => {
    const api = process.env.API_URL ?? "http://localhost:4000/api";
    const email = `sesion${Date.now()}@test.co`;
    const reg = await request.post(`${api}/auth/register`, {
      data: { fullName: "Prueba Sesión", email, password: "Abc12345" },
    });
    const { token } = await reg.json();
    await context.addCookies([{ name: "token", value: token, url: "http://localhost:3000" }]);

    await page.goto("/perfil");
    await expect(page.getByText(email)).toBeVisible();

    // Logout desde "otro dispositivo": el token de esta cookie deja de servir en el API
    await request.post(`${api}/auth/logout`, { headers: { Authorization: `Bearer ${token}` } });

    await page.goto("/perfil");
    await expect(page).toHaveURL(/\/login\?motivo=sesion/);
    await expect(page.getByText("Tu sesión expiró. Inicia sesión de nuevo.")).toBeVisible();
    expect((await context.cookies()).find((c) => c.name === "token")).toBeUndefined();
  });
});
