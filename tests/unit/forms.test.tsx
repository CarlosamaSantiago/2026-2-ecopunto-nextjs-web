import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { PointForm } from "@/components/admin/PointForm";
import { RewardForm } from "@/components/admin/RewardForm";
import { UserRolesForm } from "@/components/admin/UserRolesForm";
import { DropOffForm } from "@/components/operator/DropOffForm";
import { ProfileForm } from "@/components/profile/ProfileForm";
import type { FormState } from "@/lib/form-state";
import { categories, point } from "./fixtures";

// pruebas de los formularios: envían a la Server Action y pintan su respuesta

const m = vi.hoisted(() => ({
  loginAction: vi.fn(),
  registerAction: vi.fn(),
  logoutAction: vi.fn(),
  createCategoryAction: vi.fn(),
  updateCategoryAction: vi.fn(),
  updateUserRolesAction: vi.fn(),
  registerDropOffAction: vi.fn(),
  updateProfileAction: vi.fn(),
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("sonner", () => ({ toast: m.toast }));
vi.mock("@/app/(auth)/actions", () => ({
  loginAction: m.loginAction,
  registerAction: m.registerAction,
  logoutAction: m.logoutAction,
}));
vi.mock("@/app/(admin)/admin/actions", () => ({
  createCategoryAction: m.createCategoryAction,
  updateCategoryAction: m.updateCategoryAction,
  updateUserRolesAction: m.updateUserRolesAction,
}));
vi.mock("@/app/(operator)/operador/entregas/actions", () => ({
  registerDropOffAction: m.registerDropOffAction,
}));
vi.mock("@/app/(app)/perfil/actions", () => ({ updateProfileAction: m.updateProfileAction }));

beforeEach(() => vi.clearAllMocks());

const submit = (name: RegExp | string) => userEvent.click(screen.getByRole("button", { name }));

describe("LoginForm", () => {
  it("envía correo y contraseña y muestra los errores que devuelve la action", async () => {
    m.loginAction.mockResolvedValue({
      message: "Correo o contraseña incorrectos",
      errors: { password: "Escribe tu contraseña" },
      values: { email: "camila@ecopunto.co" },
    } satisfies FormState);
    render(<LoginForm from="/recompensas" />);
    await userEvent.type(screen.getByLabelText("Correo"), "camila@ecopunto.co");
    await submit(/iniciar sesión/i);

    expect(await screen.findByText("Correo o contraseña incorrectos")).toBeInTheDocument();
    expect(screen.getByText("Escribe tu contraseña")).toBeInTheDocument();
    const data: FormData = m.loginAction.mock.calls[0][1];
    expect(data.get("email")).toBe("camila@ecopunto.co");
    expect(data.get("from")).toBe("/recompensas");
  });

  it("sin ?from vuelve a /inicio", () => {
    const { container } = render(<LoginForm />);
    expect(container.querySelector('input[name="from"]')).toHaveValue("/inicio");
  });
});

describe("RegisterForm", () => {
  it("muestra los errores por campo", async () => {
    m.registerAction.mockResolvedValue({ errors: { fullName: "Escribe tu nombre" } });
    render(<RegisterForm />);
    await submit(/crear cuenta/i);
    expect(await screen.findByText("Escribe tu nombre")).toBeInTheDocument();
  });
});

describe("ProfileForm", () => {
  it("arranca con los datos del usuario y avisa al guardar", async () => {
    m.updateProfileAction.mockResolvedValue({
      ok: true,
      message: "Perfil actualizado",
      values: { fullName: "Camila R", phone: "" },
    });
    render(<ProfileForm fullName="Camila" phone={null} email="camila@ecopunto.co" />);
    expect(screen.getByLabelText("Nombre completo")).toHaveValue("Camila");
    expect(screen.getByLabelText("Correo")).toBeDisabled();
    await submit(/guardar cambios/i);
    await waitFor(() => expect(m.toast.success).toHaveBeenCalledWith("Perfil actualizado"));
    expect(screen.getByLabelText("Nombre completo")).toHaveValue("Camila R");
  });

  it("muestra el error general", async () => {
    m.updateProfileAction.mockResolvedValue({ ok: false, message: "No pudimos guardar" });
    render(<ProfileForm fullName="Camila" phone="300" email="c@c.co" />);
    await submit(/guardar cambios/i);
    expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos guardar");
    expect(m.toast.error).toHaveBeenCalledWith("No pudimos guardar");
  });
});

describe("CategoryForm", () => {
  it("crear: limpia el formulario y llama onDone cuando sale bien", async () => {
    m.createCategoryAction.mockResolvedValue({ ok: true, message: "Categoría creada" });
    const onDone = vi.fn();
    render(<CategoryForm onDone={onDone} />);
    expect(screen.getByLabelText("EcoPuntos")).toHaveValue(50);
    await userEvent.type(screen.getByLabelText("Nombre"), "Bombillos");
    await submit(/crear categoría/i);
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(screen.getByLabelText("Nombre")).toHaveValue("");
  });

  it("editar: usa los datos de la categoría y muestra los errores", async () => {
    m.updateCategoryAction.mockResolvedValue({
      ok: false,
      message: "Revisa los campos",
      errors: { slug: "Solo minúsculas y guiones" },
      values: { slug: "Mal Slug" },
    });
    render(<CategoryForm category={categories[0]} />);
    expect(screen.getByLabelText("Nombre")).toHaveValue("Pilas");
    await submit(/guardar cambios/i);
    expect(await screen.findByText("Solo minúsculas y guiones")).toBeInTheDocument();
    expect(screen.getByLabelText("Slug")).toHaveValue("Mal Slug");
    expect(m.updateCategoryAction).toHaveBeenCalledWith("c1", expect.anything(), expect.any(FormData));
  });
});

describe("UserRolesForm", () => {
  it("un admin no puede quitarse su propio rol admin", () => {
    const { container } = render(<UserRolesForm userId="u1" roles={["admin", "citizen"]} isSelf />);
    const boxes = screen.getAllByRole("checkbox");
    expect(boxes.filter((b) => (b as HTMLInputElement).disabled)).toHaveLength(1);
    expect(screen.getByText(/no puedes quitarte tu propio rol/i)).toBeInTheDocument();
    expect(container.querySelector('input[type="hidden"][value="admin"]')).not.toBeNull();
  });

  it("envía los roles y muestra el error del API", async () => {
    m.updateUserRolesAction.mockResolvedValue({
      ok: false,
      message: "No se pudo",
      errors: { roles: "Elige al menos un rol" },
    });
    render(<UserRolesForm userId="u2" roles={["citizen"]} isSelf={false} />);
    await submit(/guardar roles/i);
    expect(await screen.findByText("Elige al menos un rol")).toBeInTheDocument();
    expect(screen.getByText("No se pudo")).toBeInTheDocument();
    expect(m.updateUserRolesAction).toHaveBeenCalledWith("u2", expect.anything(), expect.any(FormData));
  });
});

describe("DropOffForm", () => {
  const points = [
    point(),
    point({ id: "pt2", name: "Punto Centro", neighborhood: "Centro", categories: [categories[1]] }),
  ];

  it("las categorías cambian según el punto elegido", async () => {
    render(<DropOffForm points={points} />);
    const que = () => screen.getByLabelText("Qué entregó");
    expect(que()).toHaveTextContent("Pilas");
    await userEvent.selectOptions(screen.getByLabelText("Punto"), "pt2");
    expect(que()).not.toHaveTextContent("Pilas");
    expect(que()).toHaveTextContent("Aceite (+80 EcoPuntos)");
  });

  it("muestra el mensaje de éxito", async () => {
    m.registerDropOffAction.mockResolvedValue({ ok: true, message: "Entrega registrada: +50 EcoPuntos" });
    render(<DropOffForm points={points} />);
    await submit(/registrar entrega/i);
    expect(await screen.findAllByText("Entrega registrada: +50 EcoPuntos")).not.toHaveLength(0);
  });

  it("sin puntos no se rompe", () => {
    render(<DropOffForm points={[]} />);
    expect(screen.getByLabelText("Punto")).toBeInTheDocument();
  });
});

describe("PointForm", () => {
  it("nuevo: lunes a sábado marcados, domingo no", () => {
    render(<PointForm action={vi.fn()} categories={categories} submitLabel="Crear punto" />);
    expect(screen.getByRole("checkbox", { name: "Lunes" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Domingo" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Pilas" })).not.toBeChecked();
  });

  it("editar: carga el punto y, si hay error, respeta lo que se envió", async () => {
    const action = vi.fn().mockResolvedValue({
      ok: false,
      message: "Revisa el formulario",
      errors: { categoryIds: "Elige al menos una categoría", openingHours: "Marca al menos un día" },
      values: { name: "Nuevo nombre", categoryIds: "", "day-1": "off", "opens-1": "09:00" },
    });
    render(<PointForm action={action} categories={categories} point={point()} submitLabel="Guardar" />);
    expect(screen.getByLabelText("Nombre")).toHaveValue("Punto Limonar");
    expect(screen.getByLabelText("Latitud")).toHaveValue("3.4");
    expect(screen.getByRole("checkbox", { name: "Pilas" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Martes" })).not.toBeChecked();

    await submit("Guardar");
    expect(await screen.findByText("Elige al menos una categoría")).toBeInTheDocument();
    expect(screen.getByText("Marca al menos un día")).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre")).toHaveValue("Nuevo nombre");
  });
});

describe("RewardForm", () => {
  it("cambia el ícono y muestra los errores", async () => {
    const action = vi.fn().mockResolvedValue({ ok: false, errors: { cost: "El costo debe ser mayor a 0" } });
    render(
      <RewardForm
        action={action}
        submitLabel="Guardar cupón"
        reward={
          {
            id: "r1",
            title: "Café gratis",
            description: null,
            cost: 500,
            partner: null,
            icon: "coffee",
            stock: 10,
            isActive: true,
          } as never
        }
      />,
    );
    expect(screen.getByLabelText("Título")).toHaveValue("Café gratis");
    expect(screen.getByLabelText("Stock (vacío = ilimitado)")).toHaveValue("10");
    await userEvent.selectOptions(screen.getByLabelText("Ícono"), "gift");
    expect(screen.getByLabelText("Ícono")).toHaveValue("gift");
    await submit("Guardar cupón");
    expect(await screen.findByText("El costo debe ser mayor a 0")).toBeInTheDocument();
  });

  it("nuevo: campos vacíos y stock ilimitado", () => {
    render(<RewardForm action={vi.fn()} submitLabel="Crear" />);
    expect(screen.getByLabelText("Costo en EcoPuntos")).toHaveValue("");
    expect(screen.getByLabelText("Stock (vacío = ilimitado)")).toHaveValue("");
  });
});
