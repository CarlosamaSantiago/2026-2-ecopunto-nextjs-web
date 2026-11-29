import { paginateArray } from "@/lib/rewards";
import { rewardFormDataToInput, rewardSchema } from "@/lib/validation/rewards.schema";

/** 👤 María José — formulario de cupones del admin y paginación del catálogo. */

const form = (values: Record<string, string>) => {
  const fd = new FormData();
  Object.entries(values).forEach(([k, v]) => fd.set(k, v));
  return rewardFormDataToInput(fd);
};

const valid = { title: "Helado gratis", description: "", cost: "350", partner: "", icon: "gift", stock: "" };

describe("rewardSchema", () => {
  it("convierte números y deja vacíos como undefined / null (ilimitado)", () => {
    expect(rewardSchema.parse(form(valid))).toEqual({
      title: "Helado gratis",
      description: undefined,
      cost: 350,
      partner: undefined,
      icon: "gift",
      stock: null,
    });
  });

  it("acepta 1.500 con punto de miles", () => {
    expect(rewardSchema.parse(form({ ...valid, cost: "1.500", stock: "20" }))).toMatchObject({
      cost: 1500,
      stock: 20,
    });
  });

  it.each([
    [{ title: "Ab" }, "title", "El título debe tener al menos 3 letras"],
    [{ cost: "" }, "cost", "Escribe el costo"],
    [{ cost: "abc" }, "cost", "El costo debe ser un número"],
    [{ cost: "0" }, "cost", "El costo debe ser mayor que 0"],
    [{ stock: "-1" }, "stock", "Mínimo 0"],
    [{ icon: "rocket" }, "icon", "Elige un ícono"],
  ])("rechaza %o en español", (patch, field, message) => {
    const result = rewardSchema.safeParse(form({ ...valid, ...patch }));
    expect(result.error?.issues.find((i) => i.path[0] === field)?.message).toBe(message);
  });
});

describe("paginateArray", () => {
  const items = [1, 2, 3, 4, 5, 6, 7];

  it("corta la página pedida y arma el meta", () => {
    expect(paginateArray(items, 2, 5)).toEqual({
      data: [6, 7],
      meta: { total: 7, page: 2, limit: 5, totalPages: 2 },
    });
  });

  it("una página fuera de rango cae en la última; vacío = 1 página", () => {
    expect(paginateArray(items, 9, 5).meta.page).toBe(2);
    expect(paginateArray([], 1, 5).meta).toEqual({ total: 0, page: 1, limit: 5, totalPages: 1 });
  });
});
