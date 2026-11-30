import {
  addDays,
  canTransition,
  dayChipParts,
  estimatePoints,
  isCancellable,
  isFinished,
  isSchedulableDate,
  nextStatus,
  schedulableDays,
  todayInCali,
} from "@/lib/pickups";
import {
  createPickupSchema,
  pickupFormDataToInput,
  reschedulePickupSchema,
} from "@/lib/validation/pickups.schema";

/** 👤 María José — lógica pura de recolecciones y validación con Zod. */

const UUID = "3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b90";
const UUID2 = "4a2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b91";

describe("fechas en hora de Cali", () => {
  it("todayInCali usa UTC-5: a las 9 p. m. del 27 en Cali ya es 28 en UTC", () => {
    expect(todayInCali(new Date("2026-11-28T02:00:00Z"))).toBe("2026-11-27");
  });

  it("addDays cruza meses y años", () => {
    expect(addDays("2026-12-25", 14)).toBe("2027-01-08");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("isSchedulableDate: de hoy a hoy + 14 días", () => {
    const now = new Date("2026-11-29T15:00:00Z");
    expect(isSchedulableDate("2026-11-29", now)).toBe(true);
    expect(isSchedulableDate("2026-12-13", now)).toBe(true);
    expect(isSchedulableDate("2026-11-28", now)).toBe(false);
    expect(isSchedulableDate("2026-12-14", now)).toBe(false);
  });

  it("schedulableDays devuelve 15 días empezando hoy", () => {
    const days = schedulableDays(new Date("2026-11-29T15:00:00Z"));
    expect(days).toHaveLength(15);
    expect(days[0]).toBe("2026-11-29");
    expect(days.at(-1)).toBe("2026-12-13");
  });

  it("dayChipParts arma el chip del calendario en español", () => {
    expect(dayChipParts("2026-12-01")).toEqual({ weekday: "mar", day: "1", month: "dic" });
  });
});

describe("máquina de estados (copia del backend)", () => {
  it("solo deja avanzar en orden", () => {
    expect(canTransition("SCHEDULED", "ON_THE_WAY")).toBe(true);
    expect(canTransition("SCHEDULED", "DELIVERED")).toBe(false);
    expect(canTransition("DELIVERED", "SCHEDULED")).toBe(false);
  });

  it("nextStatus da el siguiente paso, sin contar cancelar", () => {
    expect(nextStatus("SCHEDULED")).toBe("ON_THE_WAY");
    expect(nextStatus("ON_THE_WAY")).toBe("PICKED_UP");
    expect(nextStatus("PICKED_UP")).toBe("DELIVERED");
    expect(nextStatus("DELIVERED")).toBeNull();
    expect(nextStatus("CANCELLED")).toBeNull();
  });

  it("solo se cancela antes de recoger", () => {
    expect(isCancellable("SCHEDULED")).toBe(true);
    expect(isCancellable("ON_THE_WAY")).toBe(true);
    expect(isCancellable("PICKED_UP")).toBe(false);
    expect(isFinished("DELIVERED")).toBe(true);
    expect(isFinished("SCHEDULED")).toBe(false);
  });
});

it("estimatePoints suma el pointsReward de las categorías elegidas", () => {
  const categories = [
    { id: "a", pointsReward: 50 },
    { id: "b", pointsReward: 80 },
  ];
  expect(estimatePoints(["a", "b"], categories)).toBe(130);
  expect(estimatePoints(["a", "zz"], categories)).toBe(50);
  expect(estimatePoints([], categories)).toBe(0);
});

describe("createPickupSchema", () => {
  const tomorrow = addDays(todayInCali(), 1);
  const valid = {
    items: [{ categoryId: UUID, quantity: "ONE_BAG" }],
    scheduledDate: tomorrow,
    timeSlot: "10:00-12:00",
    addressId: UUID2,
    notes: "  Portería  ",
  };

  it("acepta un borrador válido y limpia las notas", () => {
    const parsed = createPickupSchema.parse(valid);
    expect(parsed.notes).toBe("Portería");
  });

  it("notas vacías quedan undefined", () => {
    expect(createPickupSchema.parse({ ...valid, notes: "   " }).notes).toBeUndefined();
  });

  it.each([
    [{ items: [] }, "items", "Elige qué vas a entregar"],
    [{ scheduledDate: "" }, "scheduledDate", "Elige el día"],
    [
      { scheduledDate: addDays(todayInCali(), 20) },
      "scheduledDate",
      "Elige un día entre hoy y los próximos 14 días",
    ],
    [{ timeSlot: "3am" }, "timeSlot", "Elige la franja"],
    [{ addressId: "" }, "addressId", "Elige una dirección"],
  ])("rechaza %o con mensaje en español", (patch, field, message) => {
    const result = createPickupSchema.safeParse({ ...valid, ...patch });
    expect(result.success).toBe(false);
    const issue = result.error!.issues.find((i) => i.path[0] === field);
    expect(issue?.message).toBe(message);
  });

  it("no deja repetir una categoría", () => {
    const result = createPickupSchema.safeParse({ ...valid, items: [valid.items[0], valid.items[0]] });
    expect(result.error?.issues[0].message).toBe("No repitas una categoría");
  });
});

it("reschedulePickupSchema exige al menos un cambio", () => {
  expect(reschedulePickupSchema.safeParse({}).success).toBe(false);
  expect(reschedulePickupSchema.safeParse({ timeSlot: "08:00-10:00" }).success).toBe(true);
});

it("pickupFormDataToInput lee los items del input oculto (y tolera JSON roto)", () => {
  const fd = new FormData();
  fd.set("items", JSON.stringify([{ categoryId: UUID, quantity: "ONE_BAG" }]));
  fd.set("scheduledDate", "2026-12-01");
  fd.set("timeSlot", "08:00-10:00");
  fd.set("addressId", UUID2);
  expect(pickupFormDataToInput(fd)).toEqual({
    items: [{ categoryId: UUID, quantity: "ONE_BAG" }],
    scheduledDate: "2026-12-01",
    timeSlot: "08:00-10:00",
    addressId: UUID2,
    notes: undefined,
  });
  fd.set("items", "{roto");
  expect(pickupFormDataToInput(fd).items).toEqual([]);
});
