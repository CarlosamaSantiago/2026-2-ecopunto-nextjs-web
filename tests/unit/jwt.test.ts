import { decodeJwt, hasRole, isExpired } from "@/lib/jwt";

/** Crea un JWT falso (firma irrelevante: el front no la verifica). */
const fakeJwt = (payload: object) => {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  const b64 = btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return `header.${b64}.firma`;
};

const payload = {
  id: "1",
  email: "camila@ecopunto.co",
  fullName: "Camila Rodríguez",
  roles: ["citizen"],
  exp: Math.floor(Date.now() / 1000) + 3600,
};

describe("decodeJwt", () => {
  it("lee el payload, incluidas tildes", () => {
    expect(decodeJwt(fakeJwt(payload))?.fullName).toBe("Camila Rodríguez");
  });

  it("devuelve null con un token basura", () => {
    expect(decodeJwt("no-es-un-jwt")).toBeNull();
    expect(decodeJwt("a.b.c")).toBeNull();
  });

  it("devuelve null si faltan campos", () => {
    expect(decodeJwt(fakeJwt({ id: "1" }))).toBeNull();
  });
});

describe("isExpired / hasRole", () => {
  it("detecta expiración", () => {
    expect(isExpired({ exp: 1 })).toBe(true);
    expect(isExpired(payload)).toBe(false);
  });

  it("valida roles", () => {
    expect(hasRole({ roles: ["citizen"] }, "admin")).toBe(false);
    expect(hasRole({ roles: ["operator"] }, "operator", "admin")).toBe(true);
    expect(hasRole(null, "citizen")).toBe(false);
  });
});
