import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RoleGate } from "@/components/session/RoleGate";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { Pagination } from "@/components/ui/Pagination";
import { safeRedirectPath, formatCOP } from "@/lib/utils";
import { useSessionStore } from "@/store/session.store";

describe("RoleGate", () => {
  it("oculta el contenido si no tiene el rol y lo muestra si sí", () => {
    useSessionStore.setState({ user: { id: "1", email: "a@a.co", fullName: "A", roles: ["citizen"] } });
    const { rerender } = render(<RoleGate roles={["admin"]}>Panel admin</RoleGate>);
    expect(screen.queryByText("Panel admin")).not.toBeInTheDocument();

    useSessionStore.setState({ user: { id: "1", email: "a@a.co", fullName: "A", roles: ["admin"] } });
    rerender(<RoleGate roles={["admin"]}>Panel admin</RoleGate>);
    expect(screen.getByText("Panel admin")).toBeInTheDocument();
  });
});

describe("Button", () => {
  it("se deshabilita mientras carga", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Guardar
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: /guardar/i }));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("TextField", () => {
  it("muestra el error accesible bajo el input", () => {
    render(<TextField label="Correo" name="email" error="Escribe un correo válido" />);
    expect(screen.getByLabelText("Correo")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Escribe un correo válido");
  });
});

describe("Pagination", () => {
  it("arma los links conservando los filtros", () => {
    render(
      <Pagination
        meta={{ page: 1, limit: 10, total: 25, totalPages: 3 }}
        basePath="/puntos"
        searchParams={{ search: "unicentro" }}
      />,
    );
    expect(screen.getByRole("link", { name: /siguiente/i })).toHaveAttribute(
      "href",
      "/puntos?search=unicentro&page=2",
    );
    expect(screen.getByText(/Página 1 de 3/)).toBeInTheDocument();
  });
});

describe("utils", () => {
  it("safeRedirectPath bloquea redirecciones externas", () => {
    expect(safeRedirectPath("/perfil")).toBe("/perfil");
    expect(safeRedirectPath("//evil.com")).toBe("/inicio");
    expect(safeRedirectPath("https://evil.com")).toBe("/inicio");
  });

  it("formatCOP formatea pesos", () => {
    expect(formatCOP(10000).replace(/\s/g, " ")).toMatch(/10\.000/);
  });
});

describe("ConfirmDialog", () => {
  it("solo ejecuta la acción al confirmar", async () => {
    // jsdom no implementa <dialog>.showModal/close
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
      this.open = false;
    };
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog
        title="¿Eliminar punto?"
        onConfirm={onConfirm}
        trigger={(open) => <Button onClick={open}>Eliminar</Button>}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancelar", hidden: true }));
    expect(onConfirm).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    await userEvent.click(screen.getByRole("button", { name: "Sí, continuar", hidden: true }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});
