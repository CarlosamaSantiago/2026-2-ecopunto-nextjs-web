import { usePickupDraftStore } from "@/store/pickup-draft.store";
import { useSessionStore } from "@/store/session.store";

describe("session.store", () => {
  beforeEach(() => useSessionStore.setState({ user: null }));

  it("hasRole depende del usuario cargado", () => {
    expect(useSessionStore.getState().hasRole("admin")).toBe(false);
    useSessionStore.getState().setUser({ id: "1", email: "a@a.co", fullName: "A", roles: ["admin"] });
    expect(useSessionStore.getState().hasRole("admin")).toBe(true);
  });
});

describe("pickup-draft.store", () => {
  beforeEach(() => usePickupDraftStore.getState().reset());

  it("toggleCategory agrega y quita", () => {
    const { toggleCategory } = usePickupDraftStore.getState();
    toggleCategory("aceite");
    expect(usePickupDraftStore.getState().items).toEqual([{ categoryId: "aceite", quantity: "ONE_BAG" }]);
    toggleCategory("aceite");
    expect(usePickupDraftStore.getState().items).toEqual([]);
  });

  it("setQuantity aplica a todos los ítems y valida el paso 1", () => {
    const s = usePickupDraftStore.getState();
    expect(s.isStepOneValid()).toBe(false);
    s.toggleCategory("pilas");
    s.toggleCategory("aceite");
    s.setQuantity("MORE_THAN_THREE");
    const { items, isStepOneValid } = usePickupDraftStore.getState();
    expect(items.every((i) => i.quantity === "MORE_THAN_THREE")).toBe(true);
    expect(isStepOneValid()).toBe(true);
  });
});
