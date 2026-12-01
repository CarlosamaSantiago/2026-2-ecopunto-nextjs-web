import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RoleBadges, StatusBadge } from "@/components/admin/RoleBadges";
import { NotificationsToggle } from "@/components/profile/NotificationsToggle";
import { TransactionItem } from "@/components/profile/TransactionItem";
import { http } from "@/lib/api/client";
import { fieldErrors, twoFactorSchema } from "@/lib/validation/auth.schema";
import { categorySchema, profileSchema, rolesSchema } from "@/lib/validation/profile.schema";
import { usePreferencesStore } from "@/store/preferences.store";
import type { EcoPointTransaction } from "@/types/api";

/** 👤 Santiago — perfil, 2FA y administración. */

describe("twoFactorSchema", () => {
  it("acepta el código con espacios como lo muestra Google Authenticator", () => {
    expect(twoFactorSchema.parse({ code: "123 456" }).code).toBe("123456");
  });

  it("rechaza códigos cortos o con letras", () => {
    for (const code of ["12345", "12a456", ""]) {
      const r = twoFactorSchema.safeParse({ code });
      expect(r.success).toBe(false);
      if (!r.success) expect(fieldErrors(r.error).code).toBe("El código tiene 6 dígitos");
    }
  });
});

describe("profileSchema", () => {
  it("teléfono opcional pero con formato válido", () => {
    expect(profileSchema.safeParse({ fullName: "Camila", phone: "" }).success).toBe(true);
    expect(profileSchema.safeParse({ fullName: "Camila", phone: "+57 300 000 0000" }).success).toBe(true);
    const bad = profileSchema.safeParse({ fullName: "Camila", phone: "abc" });
    expect(bad.success).toBe(false);
    if (!bad.success) expect(fieldErrors(bad.error).phone).toMatch(/teléfono válido/);
  });

  it("nombre mínimo 3 letras (sin contar espacios)", () => {
    expect(profileSchema.safeParse({ fullName: "  Al ", phone: "" }).success).toBe(false);
  });
});

describe("rolesSchema y categorySchema", () => {
  it("exige al menos un rol válido", () => {
    expect(rolesSchema.safeParse({ roles: [] }).success).toBe(false);
    expect(rolesSchema.safeParse({ roles: ["superheroe"] }).success).toBe(false);
    expect(rolesSchema.parse({ roles: ["operator", "citizen"] }).roles).toEqual(["operator", "citizen"]);
  });

  it("normaliza el slug y convierte los EcoPuntos a número", () => {
    const c = categorySchema.parse({
      slug: " Aceite ",
      name: "Aceite usado",
      description: "En botella",
      deliveryInstructions: "Entrégalo frío y bien cerrado",
      icon: "droplet",
      pointsReward: "50",
    });
    expect(c).toMatchObject({ slug: "aceite", pointsReward: 50 });
  });

  it("rechaza slug con espacios y puntos negativos", () => {
    const r = categorySchema.safeParse({
      slug: "aceite usado",
      name: "Ace",
      description: "x",
      deliveryInstructions: "corto",
      icon: "",
      pointsReward: "-1",
    });
    expect(r.success).toBe(false);
    if (!r.success) {
      const e = fieldErrors(r.error);
      expect(Object.keys(e)).toEqual(
        expect.arrayContaining(["slug", "description", "deliveryInstructions", "icon", "pointsReward"]),
      );
    }
  });
});

describe("NotificationsToggle (Zustand persist)", () => {
  it("cambia la preferencia y lo anuncia como switch", async () => {
    usePreferencesStore.setState({ notificationsEnabled: true });
    render(<NotificationsToggle />);
    const toggle = screen.getByRole("switch", { name: "Notificaciones" });
    expect(toggle).toHaveAttribute("aria-checked", "true");
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(usePreferencesStore.getState().notificationsEnabled).toBe(false);
  });
});

describe("TransactionItem", () => {
  const tx = (o: Partial<EcoPointTransaction>): EcoPointTransaction => ({
    id: "1",
    amount: 50,
    type: "PICKUP",
    description: "Pilas",
    createdAt: "2026-10-20T15:00:00Z",
    ...o,
  });

  it("suma en verde y resta con signo menos", () => {
    const { rerender } = render(
      <ul>
        <TransactionItem tx={tx({})} />
      </ul>,
    );
    expect(screen.getByText("Recolección a domicilio")).toBeInTheDocument();
    expect(screen.getByText("+50")).toBeInTheDocument();

    rerender(
      <ul>
        <TransactionItem tx={tx({ amount: -500, type: "REDEMPTION" })} />
      </ul>,
    );
    expect(screen.getByText("Canje de cupón")).toBeInTheDocument();
    expect(screen.getByText("−500")).toBeInTheDocument();
  });
});

describe("RoleBadges / StatusBadge", () => {
  it("muestra los roles en español", () => {
    render(
      <>
        <RoleBadges roles={["admin", "operator"]} />
        <StatusBadge isActive={false} />
      </>,
    );
    expect(screen.getByText("Administrador")).toBeInTheDocument();
    expect(screen.getByText("Operador")).toBeInTheDocument();
    expect(screen.getByText("Inactivo")).toBeInTheDocument();
  });
});

describe("cliente HTTP", () => {
  it('no manda el texto "null" como cuerpo en POST/PATCH sin datos', async () => {
    const handlers = (
      http.interceptors.request as unknown as {
        handlers: { fulfilled: (c: { data: unknown }) => { data: unknown } }[];
      }
    ).handlers;
    const config = await handlers[0].fulfilled({ data: null });
    expect(config.data).toBeUndefined();
    expect((await handlers[0].fulfilled({ data: { a: 1 } })).data).toEqual({ a: 1 });
  });
});
