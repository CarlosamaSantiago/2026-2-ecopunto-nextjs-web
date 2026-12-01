import {
  firstParam,
  formatHour,
  getOpenStatus,
  googleMapsDirectionsUrl,
  haversineKm,
  localDayAndMinutes,
  parsePage,
  travelMinutes,
  wazeUrl,
  weeklySchedule,
} from "@/lib/points";
import {
  addressSchema,
  dropOffSchema,
  pointFormDataToInput,
  pointSchema,
} from "@/lib/validation/points.schema";
import { useMapFilterStore } from "@/store/map-filter.store";

/** 👤 Joshua — utilidades de puntos, schemas Zod y store de filtros. */

/** Fecha en hora de Cali (UTC-5, sin horario de verano). */
const cali = (iso: string) => new Date(`${iso}-05:00`);
const weekdays = [1, 2, 3, 4, 5].map((day) => ({ day, opens: "08:00", closes: "18:00" }));

describe("horarios (hora de Cali)", () => {
  it("formatHour usa a. m. / p. m.", () => {
    expect(formatHour("07:00")).toBe("7:00 a. m.");
    expect(formatHour("12:30")).toBe("12:30 p. m.");
    expect(formatHour("00:15")).toBe("12:15 a. m.");
    expect(formatHour("21:00")).toBe("9:00 p. m.");
  });

  it("localDayAndMinutes no depende de la zona del navegador", () => {
    // 02:00 UTC del martes = 21:00 del lunes en Cali
    expect(localDayAndMinutes(new Date("2026-12-01T02:00:00Z"))).toEqual({ day: 1, minutes: 21 * 60 });
  });

  it("abierto: dice a qué hora cierra", () => {
    expect(getOpenStatus(weekdays, cali("2026-11-30T10:00:00"))).toEqual({
      isOpen: true,
      label: "Abierto · cierra 6:00 p. m.",
    });
  });

  it("cerrado antes de abrir: abre hoy", () => {
    expect(getOpenStatus(weekdays, cali("2026-11-30T07:00:00")).label).toBe("Cerrado · abre hoy 8:00 a. m.");
  });

  it("cerrado el viernes en la noche: abre el lunes", () => {
    expect(getOpenStatus(weekdays, cali("2026-12-04T19:00:00")).label).toBe(
      "Cerrado · abre lunes 8:00 a. m.",
    );
  });

  it("cerrado el domingo: abre mañana", () => {
    expect(getOpenStatus(weekdays, cali("2026-11-29T12:00:00")).label).toBe(
      "Cerrado · abre mañana 8:00 a. m.",
    );
  });

  it("horario que pasa la medianoche", () => {
    const night = [{ day: 5, opens: "20:00", closes: "02:00" }];
    expect(getOpenStatus(night, cali("2026-12-05T01:00:00")).isOpen).toBe(true);
    expect(getOpenStatus(night, cali("2026-12-05T03:00:00")).isOpen).toBe(false);
  });

  it("sin horario", () => {
    expect(getOpenStatus([], new Date()).label).toBe("Sin horario publicado");
  });

  it("weeklySchedule va de lunes a domingo y marca los cerrados", () => {
    const week = weeklySchedule(weekdays);
    expect(week.map((d) => d.name)).toEqual([
      "Lunes",
      "Martes",
      "Miércoles",
      "Jueves",
      "Viernes",
      "Sábado",
      "Domingo",
    ]);
    expect(week[0].text).toBe("8:00 a. m. – 6:00 p. m.");
    expect(week[6].text).toBe("Cerrado");
  });
});

describe("distancia y navegación", () => {
  it("haversineKm entre Limonar y San Fernando ≈ 5 km", () => {
    const km = haversineKm({ lat: 3.3921, lng: -76.5458 }, { lat: 3.4372, lng: -76.5441 });
    expect(km).toBeGreaterThan(4.9);
    expect(km).toBeLessThan(5.1);
  });

  it("travelMinutes nunca da 0", () => {
    expect(travelMinutes(0)).toEqual({ walking: 1, driving: 1 });
    expect(travelMinutes(4.5).walking).toBe(60);
  });

  it("links de Google Maps y Waze", () => {
    const url = new URL(
      googleMapsDirectionsUrl({ lat: 3.4, lng: -76.5 }, { lat: 3.3, lng: -76.4 }, "walking"),
    );
    expect(url.searchParams.get("destination")).toBe("3.4,-76.5");
    expect(url.searchParams.get("origin")).toBe("3.3,-76.4");
    expect(url.searchParams.get("travelmode")).toBe("walking");
    expect(googleMapsDirectionsUrl({ lat: 1, lng: 2 })).not.toContain("origin");
    expect(wazeUrl({ lat: 1, lng: 2 })).toBe("https://waze.com/ul?ll=1,2&navigate=yes");
  });
});

describe("searchParams", () => {
  it("parsePage es tolerante", () => {
    expect(parsePage("3")).toBe(3);
    expect(parsePage(["2", "5"])).toBe(2);
    expect(parsePage("abc")).toBe(1);
    expect(parsePage("-1")).toBe(1);
    expect(parsePage(undefined)).toBe(1);
  });

  it("firstParam recorta y descarta vacíos", () => {
    expect(firstParam(" aceite ")).toBe("aceite");
    expect(firstParam("   ")).toBeUndefined();
    expect(firstParam(["a", "b"])).toBe("a");
  });
});

describe("pointSchema", () => {
  const uuid = "11111111-1111-4111-8111-111111111111";
  const formData = (entries: [string, string][]) => {
    const fd = new FormData();
    for (const [k, v] of entries) fd.append(k, v);
    return fd;
  };

  it("convierte el FormData del formulario (categorías, días y horas)", () => {
    const input = pointFormDataToInput(
      formData([
        ["name", "Punto"],
        ["categoryIds", uuid],
        ["categoryIds", "22222222-2222-4222-8222-222222222222"],
        ["day-1", "on"],
        ["opens-1", "07:00"],
        ["closes-1", "17:00"],
        ["opens-2", "09:00"], // día 2 sin marcar: se ignora
      ]),
    );
    expect(input.categoryIds).toHaveLength(2);
    expect(input.openingHours).toEqual([{ day: 1, opens: "07:00", closes: "17:00" }]);
  });

  it("valida y transforma coordenadas con coma", () => {
    const res = pointSchema.safeParse({
      name: "Punto",
      address: "Cl. 1",
      neighborhood: "Centro",
      latitude: "3,45",
      longitude: "-76.53",
      description: "  ",
      categoryIds: [uuid],
      openingHours: [],
    });
    expect(res.success).toBe(true);
    expect(res.data?.latitude).toBe(3.45);
    expect(res.data?.description).toBeUndefined();
  });

  it("mensajes en español", () => {
    const res = pointSchema.safeParse({
      name: "P",
      address: "",
      neighborhood: "",
      latitude: "200",
      longitude: "abc",
      categoryIds: [],
      openingHours: [{ day: 1, opens: "08:00", closes: "08:00" }],
    });
    expect(res.success).toBe(false);
    const msgs = res.error!.issues.map((i) => i.message);
    expect(msgs).toContain("El nombre debe tener al menos 3 letras");
    expect(msgs).toContain("La latitud debe estar entre -90 y 90");
    expect(msgs).toContain("La longitud debe ser un número");
    expect(msgs).toContain("Elige al menos una categoría");
    expect(msgs).toContain("La hora de apertura y cierre no pueden ser iguales");
  });
});

describe("dropOffSchema y addressSchema", () => {
  it("drop-off: limpia el correo y convierte la cantidad", () => {
    const res = dropOffSchema.safeParse({
      pointId: "11111111-1111-4111-8111-111111111111",
      categoryId: "22222222-2222-4222-8222-222222222222",
      userEmail: "  Camila@EcoPunto.co ",
      quantity: "2,5",
    });
    expect(res.data).toMatchObject({ userEmail: "camila@ecopunto.co", quantity: 2.5 });
  });

  it("drop-off: cantidad 0 o vacía es error", () => {
    const base = { pointId: "x", categoryId: "y", userEmail: "malo" };
    const msgs = dropOffSchema.safeParse({ ...base, quantity: "0" }).error!.issues.map((i) => i.message);
    expect(msgs).toEqual(
      expect.arrayContaining([
        "Elige el punto",
        "Escribe un correo válido",
        "La cantidad debe ser mayor que 0",
      ]),
    );
    expect(dropOffSchema.safeParse({ ...base, quantity: "" }).error!.issues.map((i) => i.message)).toContain(
      "Escribe la cantidad",
    );
  });

  it("dirección: checkbox → booleano y barrio opcional", () => {
    expect(addressSchema.parse({ label: "Casa", line: "Cl. 13 # 66-40", isDefault: "on" })).toEqual({
      label: "Casa",
      line: "Cl. 13 # 66-40",
      neighborhood: undefined,
      isDefault: true,
    });
    expect(addressSchema.parse({ label: "Casa", line: "Cl. 13 # 66-40", isDefault: "" }).isDefault).toBe(
      false,
    );
    expect(addressSchema.safeParse({ label: "C", line: "x" }).success).toBe(false);
  });
});

describe("map-filter.store", () => {
  it("categoría y ubicación compartidas", () => {
    const s = useMapFilterStore.getState();
    expect(s.category).toBe("todos");
    expect(s.locationGranted).toBe(false);
    s.setCategory("aceite");
    s.setLocation(3.39, -76.54);
    expect(useMapFilterStore.getState()).toMatchObject({
      category: "aceite",
      location: { lat: 3.39, lng: -76.54 },
      locationGranted: true,
    });
  });
});
