import { canAccess, isPrivatePath } from "@/lib/routes";

describe("routes", () => {
  it("detecta rutas privadas", () => {
    expect(isPrivatePath("/inicio")).toBe(true);
    expect(isPrivatePath("/puntos/123")).toBe(true);
    expect(isPrivatePath("/")).toBe(false);
    expect(isPrivatePath("/login")).toBe(false);
    expect(isPrivatePath("/iniciooo")).toBe(false);
  });

  it("aplica permisos por rol", () => {
    expect(canAccess("/admin/usuarios", ["citizen"])).toBe(false);
    expect(canAccess("/admin/usuarios", ["admin"])).toBe(true);
    expect(canAccess("/operador", ["operator"])).toBe(true);
    expect(canAccess("/operador", ["admin"])).toBe(true);
    expect(canAccess("/recompensas", ["citizen"])).toBe(true);
  });
});
