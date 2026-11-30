import { render, screen } from "@testing-library/react";
import { AssignOperatorForm } from "@/components/admin/AssignOperatorForm";
import { assignOperatorSchema } from "@/lib/validation/pickups.schema";

/** 👤 María José — panel admin de recolecciones. */

vi.mock("@/app/(admin)/admin/recolecciones/actions", () => ({ assignOperatorAction: vi.fn() }));

it("assignOperatorSchema exige elegir un operador", () => {
  expect(assignOperatorSchema.safeParse({ operatorId: "" }).error?.issues[0].message).toBe(
    "Elige un operador",
  );
  expect(assignOperatorSchema.safeParse({ operatorId: "3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b90" }).success).toBe(
    true,
  );
});

it("AssignOperatorForm lista los operadores y deja elegido el actual", () => {
  render(
    <AssignOperatorForm
      pickupId="p1"
      operators={[
        { id: "o1", fullName: "Operador San Fernando" },
        { id: "o2", fullName: "Operadora Norte" },
      ]}
      currentOperatorId="o2"
    />,
  );
  const select = screen.getByLabelText("Operador");
  expect(select).toHaveValue("o2");
  expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
    "Sin asignar",
    "Operador San Fernando",
    "Operadora Norte",
  ]);
  expect(screen.getByRole("button", { name: "Asignar" })).toBeInTheDocument();
});
