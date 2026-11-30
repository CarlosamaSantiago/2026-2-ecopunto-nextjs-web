import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NotificationItem } from "@/components/notifications/NotificationItem";
import { BellLink } from "@/components/notifications/NotificationBell";
import { notificationHref, timeAgo } from "@/lib/notifications";
import type { AppNotification } from "@/types/api";

/** 👤 María José — campanita: links, tiempo relativo y marcar como leída. */

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const markNotificationReadAction = vi.fn();
vi.mock("@/app/(app)/notificaciones/actions", () => ({
  markNotificationReadAction: (...args: unknown[]) => markNotificationReadAction(...args),
}));

const notification = (overrides: Partial<AppNotification> = {}): AppNotification => ({
  id: "n1",
  type: "PICKUP_STATUS",
  title: "Tu reciclador va en camino",
  body: "Llegará entre 10:00-12:00.",
  isRead: false,
  data: { pickupId: "p1" },
  createdAt: "2026-11-29T15:00:00Z",
  ...overrides,
});

describe("notificationHref", () => {
  it("lleva al seguimiento si trae pickupId", () => {
    expect(notificationHref(notification())).toBe("/recolecciones/p1");
  });
  it("canjes y puntos sin recolección van a recompensas; sistema a ninguna parte", () => {
    expect(notificationHref(notification({ type: "REWARD", data: { code: "ECO" } }))).toBe("/recompensas");
    expect(notificationHref(notification({ type: "POINTS", data: null }))).toBe("/recompensas");
    expect(notificationHref(notification({ type: "SYSTEM", data: {} }))).toBeNull();
  });
});

it("timeAgo en español", () => {
  const now = new Date("2026-11-29T15:00:00Z");
  expect(timeAgo("2026-11-29T14:59:30Z", now)).toBe("hace un momento");
  expect(timeAgo("2026-11-29T14:55:00Z", now)).toBe("hace 5 minutos");
  expect(timeAgo("2026-11-29T12:00:00Z", now)).toBe("hace 3 horas");
  expect(timeAgo("2026-11-28T15:00:00Z", now)).toBe("ayer");
});

describe("BellLink", () => {
  it("con no leídas anuncia cuántas", () => {
    render(<BellLink unread={2} />);
    expect(screen.getByRole("link", { name: "Notificaciones (2 sin leer)" })).toHaveAttribute(
      "href",
      "/notificaciones",
    );
  });
  it("sin no leídas no muestra el punto", () => {
    render(<BellLink unread={0} />);
    expect(screen.getByRole("link", { name: "Notificaciones" })).toBeInTheDocument();
  });
});

describe("NotificationItem", () => {
  beforeEach(() => {
    push.mockReset();
    markNotificationReadAction.mockReset().mockResolvedValue({ ok: true });
  });

  it("al tocar una no leída la marca y navega al seguimiento", async () => {
    render(<NotificationItem notification={notification()} now={new Date("2026-11-29T15:10:00Z")} />);
    await userEvent.click(screen.getByRole("button", { name: "Sin leer: Tu reciclador va en camino" }));
    expect(markNotificationReadAction).toHaveBeenCalledWith("n1");
    expect(push).toHaveBeenCalledWith("/recolecciones/p1");
  });

  it("si ya estaba leída no vuelve a llamar al API", async () => {
    render(<NotificationItem notification={notification({ isRead: true })} />);
    await userEvent.click(screen.getByRole("button", { name: "Tu reciclador va en camino" }));
    expect(markNotificationReadAction).not.toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith("/recolecciones/p1");
  });
});
