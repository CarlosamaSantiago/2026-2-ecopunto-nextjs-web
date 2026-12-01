import {
  createSession,
  deleteSession,
  getSessionUser,
  getToken,
  requireRole,
  requireUser,
} from "@/lib/session";

// pruebas de lib/session.ts: la cookie httpOnly y las guardas de página

const m = vi.hoisted(() => ({
  jar: new Map<string, string>(),
  set: vi.fn(),
  redirect: vi.fn((to: string) => {
    throw new Error(`redirect:${to}`);
  }),
}));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (k: string) => (m.jar.has(k) ? { value: m.jar.get(k) } : undefined),
    set: (k: string, v: string, opts: unknown) => {
      m.set(k, v, opts);
      m.jar.set(k, v);
    },
    delete: (k: string) => m.jar.delete(k),
  }),
}));
vi.mock("next/navigation", () => ({ redirect: m.redirect }));
vi.mock("next/server", () => ({ connection: async () => {} }));

const fakeJwt = (payload: object) => {
  const b64 = btoa(JSON.stringify(payload)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `header.${b64}.firma`;
};
const token = (roles: string[], exp = Math.floor(Date.now() / 1000) + 3600) =>
  fakeJwt({ id: "1", email: "a@a.co", fullName: "Ana", roles, exp });

beforeEach(() => {
  m.jar.clear();
  vi.clearAllMocks();
});

it("createSession guarda el token en una cookie httpOnly de 2 horas", async () => {
  await createSession("abc");
  expect(m.set).toHaveBeenCalledWith(
    "token",
    "abc",
    expect.objectContaining({ httpOnly: true, sameSite: "lax", path: "/", maxAge: 7200 }),
  );
  expect(await getToken()).toBe("abc");
  await deleteSession();
  expect(await getToken()).toBeUndefined();
});

it("getSessionUser: null sin cookie, con token inválido o vencido", async () => {
  expect(await getSessionUser()).toBeNull();
  m.jar.set("token", "basura");
  expect(await getSessionUser()).toBeNull();
  m.jar.set("token", token(["citizen"], 1));
  expect(await getSessionUser()).toBeNull();
});

it("getSessionUser devuelve el usuario del token", async () => {
  m.jar.set("token", token(["citizen"]));
  expect(await getSessionUser()).toEqual({ id: "1", email: "a@a.co", fullName: "Ana", roles: ["citizen"] });
});

it("requireUser manda a /login si no hay sesión", async () => {
  await expect(requireUser()).rejects.toThrow("redirect:/login");
  m.jar.set("token", token(["citizen"]));
  await expect(requireUser()).resolves.toMatchObject({ id: "1" });
});

it("requireRole manda a su inicio si no tiene el rol", async () => {
  m.jar.set("token", token(["operator"]));
  await expect(requireRole("admin")).rejects.toThrow("redirect:/operador");
  await expect(requireRole("operator", "admin")).resolves.toMatchObject({ roles: ["operator"] });
});
