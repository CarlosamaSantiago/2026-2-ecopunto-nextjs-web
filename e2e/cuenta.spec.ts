import { expect, test, type Page } from "@playwright/test";
import { generate } from "otplib";

/**
 * 👤 Santiago — E2E de cuenta: 2FA, perfil y administración de usuarios.
 * Necesitan el API con seed (global-setup lo siembra). Cada test usa usuarios
 * distintos del seed para poder correr en paralelo sin pisarse.
 */

const PASSWORD = "Ecopunto123";
/** Secreto fijo del usuario demo dosfa@ecopunto.co (seed del backend). */
const SEED_2FA_SECRET = "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP";

async function login(page: Page, email: string, from?: string) {
  await page.goto(from ? `/login?from=${from}` : "/login");
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill(PASSWORD);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
}

test.describe("cuenta @backend", () => {
  test("login con verificación en dos pasos", async ({ page }) => {
    await login(page, "dosfa@ecopunto.co", "/perfil");
    await expect(page).toHaveURL(/\/login\/2fa\?from=%2Fperfil/);

    // Código mal escrito: error de validación sin llamar al API
    await page.getByLabel("Código de verificación").fill("12");
    await page.getByRole("button", { name: "Verificar" }).click();
    await expect(page.getByText("El código tiene 6 dígitos")).toBeVisible();

    // Código incorrecto: error del API
    await page.getByLabel("Código de verificación").fill("000000");
    await page.getByRole("button", { name: "Verificar" }).click();
    await expect(page.locator("form").getByRole("alert")).toContainText("Código de verificación incorrecto");

    // Código correcto -> vuelve a donde iba
    await page.getByLabel("Código de verificación").fill(await generate({ secret: SEED_2FA_SECRET }));
    await page.getByRole("button", { name: "Verificar" }).click();
    await expect(page).toHaveURL(/\/perfil$/);
    await expect(page.getByText("dosfa@ecopunto.co")).toBeVisible();
  });

  test("activar y desactivar 2FA desde Seguridad", async ({ page }) => {
    const email = `e2e.${Date.now()}@correo.co`;
    await page.goto("/registro");
    await page.getByLabel("Nombre completo").fill("Usuario E2E");
    await page.getByLabel("Correo").fill(email);
    await page.getByLabel("Contraseña").fill("Abc12345");
    await page.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(page).toHaveURL(/\/inicio$/);

    await page.goto("/perfil/seguridad");
    await expect(page.getByText("Desactivada", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Activar verificación en dos pasos" }).click();

    await expect(page.getByRole("img", { name: /Código QR/ })).toBeVisible();
    const secret = (await page.locator("code").textContent())!.trim();

    await page.getByLabel("Código de 6 dígitos").fill("000000");
    await page.getByRole("button", { name: "Confirmar y activar" }).click();
    await expect(page.locator("form").getByRole("alert")).toContainText("incorrecto");

    await page.getByLabel("Código de 6 dígitos").fill(await generate({ secret }));
    await page.getByRole("button", { name: "Confirmar y activar" }).click();
    await expect(page.getByText("Activa", { exact: true })).toBeVisible();

    await page.getByLabel("Código de 6 dígitos").fill(await generate({ secret }));
    await page.getByRole("button", { name: "Desactivar verificación en dos pasos" }).click();
    await expect(page.getByText("Desactivada", { exact: true })).toBeVisible();
  });

  test("editar mi perfil valida y guarda", async ({ page }) => {
    await login(page, "operador2@ecopunto.co");
    await expect(page).toHaveURL(/\/inicio$/);
    await page.goto("/perfil/editar");

    await page.getByLabel("Teléfono (opcional)").fill("abc");
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByText("Escribe un teléfono válido")).toBeVisible();

    await page.getByLabel("Nombre completo").fill("Operador de Unicentro");
    await page.getByLabel("Teléfono (opcional)").fill("+57 311 222 3344");
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByText("Perfil actualizado")).toBeVisible();

    await page.goto("/perfil");
    await expect(page.getByText("Operador de Unicentro")).toBeVisible();
    // Un operador ve su panel pero no el de administración
    await expect(page.getByText("Panel de operador")).toBeVisible();
    await expect(page.getByText("Panel de administración")).toHaveCount(0);
  });

  test("el perfil muestra actividad e historial de EcoPuntos", async ({ page }) => {
    await login(page, "camila@ecopunto.co");
    await expect(page).toHaveURL(/\/inicio$/);
    await page.goto("/perfil");
    await expect(page.getByRole("heading", { name: "Historial" })).toBeVisible();
    await expect(page.getByLabel("Tu actividad")).toContainText("recolecciones");

    await page.getByRole("link", { name: "Ver todo" }).click();
    await expect(page).toHaveURL(/\/perfil\/historial/);
    await expect(page.getByRole("heading", { name: "Historial de EcoPuntos" })).toBeVisible();
  });
});

test.describe("administración de usuarios @backend", () => {
  test("buscar, asignar rol, desactivar y reactivar", async ({ page }) => {
    await login(page, "admin@ecopunto.co", "/admin");
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByText("Usuarios", { exact: true }).first()).toBeVisible();

    await page.goto("/admin/usuarios");
    await page.getByLabel("Buscar").fill("valentina");
    await page.getByRole("button", { name: "Filtrar" }).click();
    await expect(page).toHaveURL(/search=valentina/);
    await page.getByRole("link", { name: "Gestionar a Valentina Ríos" }).click();

    await page.getByRole("checkbox", { name: /Operador/ }).check();
    await page.getByRole("button", { name: "Guardar roles" }).click();
    await expect(page.getByText("Roles actualizados")).toBeVisible();
    await page.reload();
    await expect(page.getByRole("checkbox", { name: /Operador/ })).toBeChecked();

    await page.getByRole("button", { name: "Desactivar cuenta" }).click();
    await page.getByRole("button", { name: "Sí, desactivar" }).click();
    await expect(page.getByText("Usuario desactivado")).toBeVisible();

    await page.getByRole("button", { name: "Reactivar cuenta" }).click();
    await expect(page.getByText("Usuario activado")).toBeVisible();
  });

  test("filtrar por rol y paginar conserva los filtros", async ({ page }) => {
    await login(page, "admin@ecopunto.co", "/admin/usuarios");
    await expect(page).toHaveURL(/\/admin\/usuarios$/);
    await expect(page.getByText(/Página 1 de \d+/)).toBeVisible();

    await page.getByRole("link", { name: /Siguiente/ }).click();
    await expect(page).toHaveURL(/page=2/);

    await page.getByLabel("Rol").selectOption("operator");
    await page.getByRole("button", { name: "Filtrar" }).click();
    await expect(page).toHaveURL(/role=operator/);
    // En celular la lista es de tarjetas (en escritorio, tabla)
    const rows = page.getByRole("list", { name: "Lista de usuarios" }).getByRole("listitem");
    await expect(rows).not.toHaveCount(0);
    for (const row of await rows.all()) {
      await expect(row).toContainText("Operador");
    }
  });

  test("el admin no puede quitarse su propio rol", async ({ page }) => {
    await login(page, "admin@ecopunto.co", "/admin/usuarios?search=admin%40ecopunto.co");
    await page.getByRole("link", { name: "Gestionar a Admin EcoPunto" }).click();
    await expect(page.getByRole("checkbox", { name: /Administrador/ })).toBeDisabled();
    await expect(page.getByText("Esta es tu cuenta: no puedes desactivarla.")).toBeVisible();
  });
});
