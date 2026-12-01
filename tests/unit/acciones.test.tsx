import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CategoryRow } from "@/components/admin/CategoryRow";
import { FlashToast } from "@/components/admin/FlashToast";
import { PointAdminActions } from "@/components/admin/PointAdminActions";
import { RewardDeleteButton } from "@/components/admin/RewardDeleteButton";
import { UserStatusToggle } from "@/components/admin/UserStatusToggle";
import { MarkAllReadButton } from "@/components/notifications/MarkAllReadButton";
import { PickupActions } from "@/components/pickups/PickupActions";
import { PickupStepTwo } from "@/components/pickups/PickupStepTwo";
import { AddressManager } from "@/components/profile/AddressManager";
import { LogoutButton } from "@/components/session/LogoutButton";
import { usePickupDraftStore } from "@/store/pickup-draft.store";
import { useSessionStore } from "@/store/session.store";
import { address, categories, pickup, polyfillDialog } from "./fixtures";

// pruebas de los botones que llaman Server Actions (con toast y ConfirmDialog)

const m = vi.hoisted(() => ({
  toast: { success: vi.fn(), error: vi.fn() },
  replace: vi.fn(),
  router: {} as { replace: unknown; push: unknown },
  cancelPickupAction: vi.fn(),
  reschedulePickupAction: vi.fn(),
  createPickupAction: vi.fn(),
  saveAddressAction: vi.fn(),
  deleteAddressAction: vi.fn(),
  setDefaultAddressAction: vi.fn(),
  deleteCategoryAction: vi.fn(),
  updateUserStatusAction: vi.fn(),
  setPointVerifiedAction: vi.fn(),
  deletePointAction: vi.fn(),
  markAllNotificationsReadAction: vi.fn(),
  deleteRewardAction: vi.fn(),
  logoutAction: vi.fn(),
}));

vi.mock("sonner", () => ({ toast: m.toast }));
vi.mock("next/navigation", () => ({
  // el mismo objeto en cada render, como el router real
  useRouter: () => Object.assign(m.router, { replace: m.replace, push: vi.fn() }),
  usePathname: () => "/admin/puntos",
}));
vi.mock("@/app/(app)/recolecciones/actions", () => ({
  cancelPickupAction: m.cancelPickupAction,
  reschedulePickupAction: m.reschedulePickupAction,
}));
vi.mock("@/app/(app)/agendar/actions", () => ({ createPickupAction: m.createPickupAction }));
vi.mock("@/app/(app)/perfil/direcciones/actions", () => ({
  saveAddressAction: m.saveAddressAction,
  deleteAddressAction: m.deleteAddressAction,
  setDefaultAddressAction: m.setDefaultAddressAction,
}));
vi.mock("@/app/(admin)/admin/actions", () => ({
  deleteCategoryAction: m.deleteCategoryAction,
  updateUserStatusAction: m.updateUserStatusAction,
  createCategoryAction: vi.fn(),
  updateCategoryAction: vi.fn(),
}));
vi.mock("@/app/(admin)/admin/puntos/actions", () => ({
  setPointVerifiedAction: m.setPointVerifiedAction,
  deletePointAction: m.deletePointAction,
}));
vi.mock("@/app/(app)/notificaciones/actions", () => ({
  markAllNotificationsReadAction: m.markAllNotificationsReadAction,
}));
vi.mock("@/app/(admin)/admin/recompensas/actions", () => ({ deleteRewardAction: m.deleteRewardAction }));
vi.mock("@/app/(auth)/actions", () => ({ logoutAction: m.logoutAction }));

beforeAll(polyfillDialog);
beforeEach(() => vi.clearAllMocks());

const click = (name: RegExp | string) => userEvent.click(screen.getByRole("button", { name }));

describe("PickupActions", () => {
  it("cancelar pide confirmación y avisa con un toast", async () => {
    m.cancelPickupAction.mockResolvedValue({ ok: true, message: "Recolección cancelada" });
    render(<PickupActions pickup={pickup()} isOwner />);
    await click(/cancelar recolección/i);
    await click("Sí, cancelar");
    await waitFor(() => expect(m.toast.success).toHaveBeenCalledWith("Recolección cancelada"));
    expect(m.cancelPickupAction).toHaveBeenCalledWith("p1");
  });

  it("si cancelar falla muestra el error", async () => {
    m.cancelPickupAction.mockResolvedValue({ ok: false });
    render(<PickupActions pickup={pickup({ status: "ON_THE_WAY" })} isOwner />);
    // en camino ya no se puede reagendar
    expect(screen.queryByRole("button", { name: /reagendar/i })).not.toBeInTheDocument();
    await click(/cancelar recolección/i);
    await click("Sí, cancelar");
    await waitFor(() => expect(m.toast.error).toHaveBeenCalledWith("No pudimos cancelar la recolección"));
  });

  it("reagendar abre el formulario, guarda y se cierra", async () => {
    m.reschedulePickupAction.mockResolvedValue({ ok: true, message: "Reagendada" });
    render(<PickupActions pickup={pickup()} isOwner />);
    await click(/reagendar/i);
    expect(screen.getByLabelText("Indicaciones (opcional)")).toHaveValue("Portería");
    await userEvent.selectOptions(screen.getByLabelText("Nueva franja"), "14:00-16:00");
    await click(/guardar cambios/i);
    await waitFor(() => expect(screen.queryByLabelText("Nueva franja")).not.toBeInTheDocument());
    expect(m.reschedulePickupAction).toHaveBeenCalledWith("p1", expect.anything(), expect.any(FormData));
  });

  it("reagendar: errores y botón cerrar", async () => {
    m.reschedulePickupAction.mockResolvedValue({
      ok: false,
      message: "Esa franja ya pasó",
      errors: { timeSlot: "Elige otra franja" },
      values: { timeSlot: "08:00-10:00", scheduledDate: "", notes: "" },
    });
    render(<PickupActions pickup={pickup({ notes: null })} isOwner />);
    await click(/reagendar/i);
    await click(/guardar cambios/i);
    expect(await screen.findByText("Elige otra franja")).toBeInTheDocument();
    await click("Cerrar");
    expect(screen.queryByLabelText("Nueva franja")).not.toBeInTheDocument();
  });

  it("recogida o entregada: sin botones", () => {
    const { container } = render(<PickupActions pickup={pickup({ status: "DELIVERED" })} isOwner />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("PickupStepTwo", () => {
  const addresses = [address(), address({ id: "a2", label: "Trabajo", isDefault: false })];

  beforeEach(() => usePickupDraftStore.getState().reset());

  it("sin borrador manda al paso 1", () => {
    render(<PickupStepTwo categories={categories} addresses={addresses} />);
    expect(screen.getByText("Primero elige qué vas a entregar")).toBeInTheDocument();
  });

  it("elige día, franja, dirección y notas, y al crear va al seguimiento", async () => {
    usePickupDraftStore.setState({ items: [{ categoryId: "c1", quantity: "ONE_BAG" }] });
    m.createPickupAction.mockResolvedValue({ ok: true, message: "Agendada", values: { pickupId: "p9" } });
    render(<PickupStepTwo categories={categories} addresses={addresses} />);

    // la predeterminada viene marcada
    expect(screen.getByRole("radio", { name: /casa/i })).toBeChecked();
    await userEvent.click(screen.getAllByRole("radio")[0]);
    await userEvent.click(screen.getByText("2:00 – 4:00 p. m."));
    await userEvent.click(screen.getByText("Trabajo"));
    await userEvent.type(screen.getByLabelText(/indicaciones/i), "Portería");

    const draft = usePickupDraftStore.getState();
    expect(draft.timeSlot).toBe("14:00-16:00");
    expect(draft.addressId).toBe("a2");
    expect(draft.notes).toBe("Portería");
    expect(draft.scheduledDate).not.toBeNull();
    expect(screen.getByText(/\+50 EcoPuntos/)).toBeInTheDocument();

    await click(/confirmar recolección/i);
    await waitFor(() => expect(m.replace).toHaveBeenCalledWith("/recolecciones/p9?agendada=1"));
    expect(usePickupDraftStore.getState().items).toHaveLength(0);
  });

  it("sin direcciones invita a crear una y muestra los errores", async () => {
    usePickupDraftStore.setState({ items: [{ categoryId: "c2", quantity: "TWO_THREE_BAGS" }] });
    m.createPickupAction.mockResolvedValue({
      ok: false,
      message: "Revisa los datos",
      errors: {
        scheduledDate: "Elige un día",
        timeSlot: "Elige una franja",
        addressId: "Elige una dirección",
      },
    });
    render(<PickupStepTwo categories={categories} addresses={[]} />);
    expect(screen.getByText("No tienes direcciones")).toBeInTheDocument();
    await click(/confirmar recolección/i);
    expect(await screen.findByText("Elige un día")).toBeInTheDocument();
    expect(screen.getByText("Elige una franja")).toBeInTheDocument();
    expect(screen.getByText("Elige una dirección")).toBeInTheDocument();
  });
});

describe("AddressManager", () => {
  it("sin direcciones abre el formulario de una vez", () => {
    render(<AddressManager addresses={[]} />);
    expect(screen.getByText("Nueva dirección")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /predeterminada/i })).toBeChecked();
    expect(screen.queryByRole("button", { name: "Cancelar" })).not.toBeInTheDocument();
  });

  it("marca predeterminada y elimina con confirmación", async () => {
    m.setDefaultAddressAction.mockResolvedValue({ ok: true, message: "Lista" });
    m.deleteAddressAction.mockResolvedValue({ ok: false });
    render(
      <AddressManager
        addresses={[address(), address({ id: "a2", label: "Trabajo", isDefault: false, neighborhood: null })]}
      />,
    );
    await click("Marcar Trabajo como predeterminada");
    await waitFor(() => expect(m.toast.success).toHaveBeenCalledWith("Lista"));
    expect(m.setDefaultAddressAction).toHaveBeenCalledWith("a2");

    await click("Eliminar Casa");
    expect(screen.getByText(/otra pasará a serlo/)).toBeInTheDocument();
    await click("Sí, eliminar");
    await waitFor(() => expect(m.toast.error).toHaveBeenCalledWith("No pudimos completar la acción"));
  });

  it("editar: carga los datos, guarda y cierra el formulario", async () => {
    m.saveAddressAction.mockResolvedValue({ ok: true, message: "Guardada" });
    const { container } = render(<AddressManager addresses={[address({ isDefault: false })]} />);
    await click("Editar Casa");
    expect(screen.getByLabelText("Nombre")).toHaveValue("Casa");
    expect(container.querySelector('input[name="id"]')).toHaveValue("a1");
    await click(/guardar cambios/i);
    await waitFor(() => expect(screen.queryByLabelText("Nombre")).not.toBeInTheDocument());
  });

  it("agregar y cancelar", async () => {
    m.saveAddressAction.mockResolvedValue({
      ok: false,
      message: "Error",
      errors: { line: "Escribe la dirección" },
    });
    render(<AddressManager addresses={[address()]} />);
    await click(/agregar dirección/i);
    await click("Agregar");
    expect(await screen.findByText("Escribe la dirección")).toBeInTheDocument();
    await click("Cancelar");
    expect(screen.queryByText("Nueva dirección")).not.toBeInTheDocument();
  });
});

describe("CategoryRow", () => {
  it("edita en línea y desactiva con confirmación", async () => {
    m.deleteCategoryAction.mockResolvedValueOnce({ ok: true, message: "Desactivada" });
    render(
      <ul>
        <CategoryRow category={categories[0]} />
      </ul>,
    );
    expect(screen.getByText("🔋")).toBeInTheDocument();
    await click("Editar");
    expect(screen.getByLabelText("Nombre")).toHaveValue("Pilas");
    await click("Cancelar");
    expect(screen.queryByLabelText("Nombre")).not.toBeInTheDocument();

    await click("Desactivar");
    await click("Sí, desactivar");
    await waitFor(() => expect(m.toast.success).toHaveBeenCalledWith("Desactivada"));
  });

  it("muestra el error si no se pudo desactivar", async () => {
    m.deleteCategoryAction.mockResolvedValueOnce({ ok: false, message: "No se pudo" });
    render(
      <ul>
        <CategoryRow category={{ ...categories[0], icon: "desconocido" }} />
      </ul>,
    );
    expect(screen.getByText("♻️")).toBeInTheDocument();
    await click("Desactivar");
    await click("Sí, desactivar");
    await waitFor(() => expect(m.toast.error).toHaveBeenCalledWith("No se pudo"));
  });
});

describe("UserStatusToggle", () => {
  it("desactivar pide confirmación", async () => {
    m.updateUserStatusAction.mockResolvedValue({ ok: true, message: "Cuenta desactivada" });
    render(<UserStatusToggle userId="u1" isActive fullName="Camila" />);
    await click(/desactivar cuenta/i);
    expect(screen.getByText("¿Desactivar a Camila?")).toBeInTheDocument();
    await click("Sí, desactivar");
    await waitFor(() => expect(m.updateUserStatusAction).toHaveBeenCalledWith("u1", false));
    expect(m.toast.success).toHaveBeenCalledWith("Cuenta desactivada");
  });

  it("reactivar va directo", async () => {
    m.updateUserStatusAction.mockResolvedValue({ ok: false, message: "Error" });
    render(<UserStatusToggle userId="u1" isActive={false} fullName="Camila" />);
    await click(/reactivar cuenta/i);
    await waitFor(() => expect(m.toast.error).toHaveBeenCalledWith("Error"));
    expect(m.updateUserStatusAction).toHaveBeenCalledWith("u1", true);
  });
});

describe("PointAdminActions", () => {
  it("dar sello y eliminar", async () => {
    m.setPointVerifiedAction.mockResolvedValue({ ok: true, message: "Sello dado" });
    m.deletePointAction.mockResolvedValue({ ok: false, message: "No se pudo eliminar" });
    render(<PointAdminActions id="pt1" name="Punto Limonar" isVerified={false} />);
    await click(/dar sello/i);
    await waitFor(() => expect(m.toast.success).toHaveBeenCalledWith("Sello dado"));
    expect(m.setPointVerifiedAction).toHaveBeenCalledWith("pt1", true);

    await click("Eliminar");
    await click("Sí, eliminar");
    await waitFor(() => expect(m.toast.error).toHaveBeenCalledWith("No se pudo eliminar"));
  });

  it("verificado: quitar sello", async () => {
    m.setPointVerifiedAction.mockResolvedValue(undefined);
    render(<PointAdminActions id="pt1" name="X" isVerified />);
    expect(screen.getByText(/aparece primero/)).toBeInTheDocument();
    await click(/quitar sello/i);
    await waitFor(() => expect(m.setPointVerifiedAction).toHaveBeenCalledWith("pt1", false));
    expect(m.toast.error).not.toHaveBeenCalled();
  });
});

describe("MarkAllReadButton", () => {
  it("avisa si sale bien o mal", async () => {
    m.markAllNotificationsReadAction.mockResolvedValueOnce({ ok: true, message: "Listo" });
    m.markAllNotificationsReadAction.mockResolvedValueOnce({ ok: false });
    render(<MarkAllReadButton />);
    await click(/marcar todas/i);
    await waitFor(() => expect(m.toast.success).toHaveBeenCalledWith("Listo"));
    await click(/marcar todas/i);
    await waitFor(() => expect(m.toast.error).toHaveBeenCalledWith("No pudimos marcarlas como leídas"));
  });
});

describe("RewardDeleteButton", () => {
  it("si falla muestra el error", async () => {
    m.deleteRewardAction.mockResolvedValue({ ok: false, message: "No se pudo" });
    render(<RewardDeleteButton id="r1" title="Café" />);
    await click("Eliminar Café");
    await click("Sí, eliminar");
    await waitFor(() => expect(m.toast.error).toHaveBeenCalledWith("No se pudo"));
  });
});

describe("FlashToast", () => {
  it("muestra el mensaje una vez y limpia la URL", () => {
    render(<FlashToast message="Punto creado" />);
    expect(m.toast.success).toHaveBeenCalledWith("Punto creado", { id: "flash-Punto creado" });
    expect(m.replace).toHaveBeenCalledWith("/admin/puntos", { scroll: false });
  });

  it("sin mensaje no hace nada", () => {
    render(<FlashToast />);
    expect(m.toast.success).not.toHaveBeenCalled();
  });
});

describe("LogoutButton", () => {
  it("limpia la sesión y el borrador al salir", async () => {
    useSessionStore.setState({ user: { id: "1", email: "a@a.co", fullName: "A", roles: ["citizen"] } });
    usePickupDraftStore.setState({ items: [{ categoryId: "c1", quantity: "ONE_BAG" }] });
    render(<LogoutButton />);
    await userEvent.click(screen.getByRole("button"));
    expect(useSessionStore.getState().user).toBeNull();
    expect(usePickupDraftStore.getState().items).toHaveLength(0);
  });
});
