"use client";

import { useActionState, useState } from "react";
import { MousePointerClick } from "lucide-react";
import { PointsMapLoader } from "@/components/map/PointsMapLoader";
import { Card } from "@/components/ui/Card";
import { FormError, TextAreaField, TextField } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useActionToast } from "@/components/ui/useActionToast";
import { initialFormState, type FormState } from "@/lib/form-state";
import { CALI_CENTER, DAY_NAMES } from "@/lib/points";
import type { CollectionPoint, WasteCategory } from "@/types/api";

/**
 * 👤 Joshua — formulario de punto (admin: nuevo y editar).
 * La ubicación se escribe o se elige haciendo clic en el mapa.
 * Horario: un checkbox por día con hora de apertura y cierre.
 */
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function PointForm({
  action,
  categories,
  point,
  submitLabel,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  categories: WasteCategory[];
  point?: CollectionPoint;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, initialFormState);
  useActionToast(state);

  const v = (k: string, fallback = "") => state.values?.[k] ?? fallback;
  const [lat, setLat] = useState(v("latitude", point ? String(point.latitude) : ""));
  const [lng, setLng] = useState(v("longitude", point ? String(point.longitude) : ""));

  const numLat = Number(lat.replace(",", "."));
  const numLng = Number(lng.replace(",", "."));
  const hasCoords = lat !== "" && lng !== "" && Number.isFinite(numLat) && Number.isFinite(numLng);
  const preview = hasCoords ? { lat: numLat, lng: numLng } : CALI_CENTER;

  // Si la acción devolvió values (hubo error), mandan sobre los datos del punto.
  const sent = state.values;
  const selectedCategories = new Set(
    sent ? (sent.categoryIds ?? "").split(",").filter(Boolean) : (point?.categories.map((c) => c.id) ?? []),
  );
  const hoursByDay = new Map(point?.openingHours.map((h) => [h.day, h]) ?? []);

  return (
    <form action={formAction} className="flex flex-col gap-6" noValidate>
      <FormError message={state.ok ? undefined : state.message} />

      <Card className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Datos del punto</h2>
        <TextField
          label="Nombre"
          name="name"
          defaultValue={v("name", point?.name)}
          error={state.errors?.name}
        />
        <TextAreaField
          label="Descripción (opcional)"
          name="description"
          defaultValue={v("description", point?.description ?? "")}
          error={state.errors?.description}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            label="Dirección"
            name="address"
            placeholder="Cl. 5 # 38-12"
            defaultValue={v("address", point?.address)}
            error={state.errors?.address}
          />
          <TextField
            label="Barrio"
            name="neighborhood"
            defaultValue={v("neighborhood", point?.neighborhood)}
            error={state.errors?.neighborhood}
          />
          <TextField
            label="Ciudad (opcional)"
            name="city"
            placeholder="Cali"
            defaultValue={v("city", point?.city)}
            error={state.errors?.city}
          />
          <TextField
            label="Teléfono (opcional)"
            name="phone"
            type="tel"
            defaultValue={v("phone", point?.phone ?? "")}
            error={state.errors?.phone}
          />
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Ubicación</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            label="Latitud"
            name="latitude"
            inputMode="decimal"
            placeholder="3.4372"
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            error={state.errors?.latitude}
          />
          <TextField
            label="Longitud"
            name="longitude"
            inputMode="decimal"
            placeholder="-76.5441"
            value={lng}
            onChange={(e) => setLng(e.target.value)}
            error={state.errors?.longitude}
          />
        </div>
        <p className="text-ink-500 flex items-center gap-2 text-sm">
          <MousePointerClick className="size-4" aria-hidden /> También puedes hacer clic en el mapa para
          ubicar el punto.
        </p>
        <PointsMapLoader
          points={
            hasCoords
              ? [
                  {
                    id: "preview",
                    name: "Ubicación del punto",
                    latitude: numLat,
                    longitude: numLng,
                    categories: [],
                  },
                ]
              : []
          }
          center={preview}
          zoom={hasCoords ? 15 : 12}
          onMapClick={(la, ln) => {
            setLat(la.toFixed(5));
            setLng(ln.toFixed(5));
          }}
          className="rounded-card h-64 w-full"
        />
      </Card>

      <Card className="flex flex-col gap-3">
        <fieldset>
          <legend className="text-lg font-semibold">Qué recibe</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {categories.map((c) => (
              <label
                key={c.id}
                className="border-line has-checked:border-brand-700 has-checked:bg-brand-50 flex cursor-pointer items-center gap-2 rounded-xl border bg-white px-4 py-2 text-sm font-semibold"
              >
                <input
                  type="checkbox"
                  name="categoryIds"
                  value={c.id}
                  defaultChecked={selectedCategories.has(c.id)}
                  className="accent-brand-700 size-4"
                />
                {c.name}
              </label>
            ))}
          </div>
        </fieldset>
        {state.errors?.categoryIds && (
          <p role="alert" className="text-danger text-sm">
            {state.errors.categoryIds}
          </p>
        )}
      </Card>

      <Card className="flex flex-col gap-3">
        <fieldset>
          <legend className="text-lg font-semibold">Horario</legend>
          <p className="text-ink-500 text-sm">Marca los días que abre. Hora de Cali.</p>
          <div className="mt-3 flex flex-col gap-2">
            {WEEK_ORDER.map((day) => {
              const h = hoursByDay.get(day);
              const enabledByDefault = sent ? sent[`day-${day}`] === "on" : point ? !!h : day !== 0;
              return (
                <div key={day} className="flex flex-wrap items-center gap-3">
                  <label className="flex w-32 items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      name={`day-${day}`}
                      defaultChecked={enabledByDefault}
                      className="accent-brand-700 size-4"
                    />
                    {DAY_NAMES[day]}
                  </label>
                  <label className="text-ink-500 flex items-center gap-1 text-sm">
                    <span className="sr-only">{DAY_NAMES[day]}: abre</span>
                    <input
                      type="time"
                      name={`opens-${day}`}
                      defaultValue={sent?.[`opens-${day}`] ?? h?.opens ?? "08:00"}
                      className="border-line rounded-lg border bg-white px-2 py-1.5"
                    />
                  </label>
                  <span className="text-ink-500 text-sm">a</span>
                  <label className="text-ink-500 flex items-center gap-1 text-sm">
                    <span className="sr-only">{DAY_NAMES[day]}: cierra</span>
                    <input
                      type="time"
                      name={`closes-${day}`}
                      defaultValue={sent?.[`closes-${day}`] ?? h?.closes ?? "18:00"}
                      className="border-line rounded-lg border bg-white px-2 py-1.5"
                    />
                  </label>
                </div>
              );
            })}
          </div>
        </fieldset>
        {state.errors?.openingHours && (
          <p role="alert" className="text-danger text-sm">
            {state.errors.openingHours}
          </p>
        )}
      </Card>

      <SubmitButton className="md:max-w-xs">{submitLabel}</SubmitButton>
    </form>
  );
}
