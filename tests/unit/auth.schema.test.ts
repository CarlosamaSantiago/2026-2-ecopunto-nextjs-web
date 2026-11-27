import { fieldErrors, loginSchema, registerSchema } from "@/lib/validation/auth.schema";

describe("registerSchema", () => {
  it("acepta datos válidos y normaliza el correo", () => {
    const r = registerSchema.parse({ fullName: "Camila", email: "  CAMILA@Eco.co ", password: "Abc12345" });
    expect(r.email).toBe("camila@eco.co");
  });

  it("explica qué le falta a la contraseña", () => {
    const r = registerSchema.safeParse({ fullName: "Camila", email: "c@e.co", password: "abcdefgh" });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error).password).toMatch(/mayúscula/);
  });
});

describe("loginSchema", () => {
  it("rechaza correo inválido con mensaje en español", () => {
    const r = loginSchema.safeParse({ email: "malo", password: "x" });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error).email).toBe("Escribe un correo válido");
  });
});
