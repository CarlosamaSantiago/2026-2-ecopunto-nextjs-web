import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DirectionsView } from "@/components/points/DirectionsView";
import { NearbyExplorer } from "@/components/points/NearbyExplorer";
import { SearchBar } from "@/components/points/SearchBar";
import { useUserLocation } from "@/components/points/useUserLocation";
import { useMapFilterStore } from "@/store/map-filter.store";
import { point } from "./fixtures";

// pruebas de Inicio (puntos cercanos), Buscar, Cómo llegar y la ubicación

const m = vi.hoisted(() => ({
  replace: vi.fn(),
  router: {} as Record<string, unknown>,
  params: new URLSearchParams(),
  fetchNearbyAction: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => Object.assign(m.router, { replace: m.replace }),
  usePathname: () => "/buscar",
  useSearchParams: () => m.params,
}));
vi.mock("@/app/(app)/inicio/actions", () => ({ fetchNearbyAction: m.fetchNearbyAction }));

const CALI = { lat: 3.4516, lng: -76.532 };

// navigator.geolocation falso: "ok" da la ubicación, "error" la niega
function mockGeolocation(result: "ok" | "error" | "none") {
  const getCurrentPosition = vi.fn((ok: PositionCallback, fail: PositionErrorCallback) => {
    if (result === "ok") ok({ coords: { latitude: 3.37, longitude: -76.53 } } as GeolocationPosition);
    else fail({} as GeolocationPositionError);
  });
  Object.defineProperty(navigator, "geolocation", {
    configurable: true,
    value: result === "none" ? undefined : { getCurrentPosition },
  });
  return getCurrentPosition;
}

beforeEach(() => {
  vi.clearAllMocks();
  m.params = new URLSearchParams();
  useMapFilterStore.setState({ category: "todos", location: CALI, locationGranted: false });
});

describe("useUserLocation", () => {
  it("guarda la ubicación cuando el usuario la da", () => {
    mockGeolocation("ok");
    const { result } = renderHook(() => useUserLocation());
    expect(result.current.status).toBe("idle");
    act(() => result.current.request());
    expect(result.current.status).toBe("granted");
    expect(useMapFilterStore.getState().location).toEqual({ lat: 3.37, lng: -76.53 });
  });

  it("denegada o sin soporte", () => {
    mockGeolocation("error");
    const { result } = renderHook(() => useUserLocation());
    act(() => result.current.request());
    expect(result.current.status).toBe("denied");

    mockGeolocation("none");
    act(() => result.current.request());
    expect(result.current.status).toBe("unsupported");
  });
});

describe("NearbyExplorer", () => {
  it("pide la ubicación y lista los puntos cercanos", async () => {
    mockGeolocation("error");
    m.fetchNearbyAction.mockResolvedValue({
      ok: true,
      points: [{ ...point(), distanceKm: 1.2, isOpenNow: true }],
    });
    render(<NearbyExplorer />);
    expect(await screen.findByText("Punto Limonar")).toBeInTheDocument();
    expect(screen.getByText(/centro de Cali/)).toBeInTheDocument();
    expect(m.fetchNearbyAction).toHaveBeenCalledWith({ ...CALI, category: "todos" });
  });

  it("si falla deja reintentar", async () => {
    mockGeolocation("none");
    m.fetchNearbyAction.mockResolvedValueOnce({ ok: false, message: "El API no responde" });
    m.fetchNearbyAction.mockResolvedValueOnce({ ok: true, points: [] });
    render(<NearbyExplorer />);
    expect(await screen.findByText("El API no responde")).toBeInTheDocument();
    expect(screen.getByText(/no comparte ubicación/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("No hay puntos cerca")).toBeInTheDocument();
  });

  it("con ubicación dada no muestra el aviso", async () => {
    useMapFilterStore.setState({ locationGranted: true });
    m.fetchNearbyAction.mockResolvedValue({ ok: true, points: [] });
    render(<NearbyExplorer />);
    await screen.findByText("No hay puntos cerca");
    expect(screen.queryByText(/Usar mi ubicación/)).not.toBeInTheDocument();
  });

  it("el botón Usar mi ubicación vuelve a pedirla", async () => {
    const geo = mockGeolocation("error");
    m.fetchNearbyAction.mockResolvedValue({ ok: true, points: [] });
    render(<NearbyExplorer />);
    await userEvent.click(await screen.findByRole("button", { name: /usar mi ubicación/i }));
    expect(geo).toHaveBeenCalledTimes(2);
  });
});

describe("SearchBar", () => {
  it("escribir actualiza ?search después de una pausa", async () => {
    render(<SearchBar debounceMs={0} />);
    await userEvent.type(screen.getByLabelText("Buscar puntos"), "limonar");
    await waitFor(() =>
      expect(m.replace).toHaveBeenLastCalledWith("/buscar?search=limonar", { scroll: false }),
    );
  });

  it("borrar la búsqueda quita el parámetro y la página", async () => {
    m.params = new URLSearchParams("search=centro&page=2");
    render(<SearchBar />);
    await userEvent.click(screen.getByRole("button", { name: "Borrar búsqueda" }));
    expect(screen.getByLabelText("Buscar puntos")).toHaveValue("");
    expect(m.replace).toHaveBeenCalledWith("/buscar?", { scroll: false });
  });

  it("arranca con la categoría elegida en el inicio y la cambia con los chips", async () => {
    useMapFilterStore.setState({ category: "aceite" });
    render(<SearchBar />);
    expect(m.replace).toHaveBeenCalledWith("/buscar?category=aceite", { scroll: false });
    await userEvent.click(screen.getByRole("button", { name: /pilas/i }));
    expect(useMapFilterStore.getState().category).toBe("pilas");
  });
});

describe("DirectionsView", () => {
  it("sin ubicación pide activarla", async () => {
    mockGeolocation("error");
    render(<DirectionsView point={point()} />);
    expect(screen.getByText(/Activa tu ubicación/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /waze/i })).toHaveAttribute(
      "href",
      expect.stringContaining("waze"),
    );
    await userEvent.click(screen.getByRole("button", { name: /ubicarme/i }));
  });

  it("con ubicación muestra distancia y cambia entre a pie y en carro", async () => {
    useMapFilterStore.setState({ locationGranted: true, location: { lat: 3.41, lng: -76.51 } });
    render(<DirectionsView point={point()} />);
    expect(screen.getByText(/caminando/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /en carro/i }));
    expect(screen.getByText(/en carro \(aprox/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /google maps/i })).toHaveAttribute(
      "href",
      expect.stringContaining("driving"),
    );
  });
});
