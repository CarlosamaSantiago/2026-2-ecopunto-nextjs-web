"use client";

import { ArrowRight, Leaf } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Skeleton } from "@/components/ui/Spinner";
import { estimatePoints, QUANTITIES } from "@/lib/pickups";
import { cn, formatPoints, QUANTITY_LABEL } from "@/lib/utils";
import { usePickupDraftStore } from "@/store/pickup-draft.store";
import type { WasteCategory } from "@/types/api";
import { CategoryIcon } from "./CategoryIcon";
import { useHydrated } from "./useHydrated";

// paso 1: elegir residuos y cantidad, se guarda en el store del borrador
export function PickupStepOne({ categories }: { categories: WasteCategory[] }) {
  // espera a que cargue el navegador porque el borrador esta en sessionStorage
  const hydrated = useHydrated();

  // lo que hay en el borrador y las funciones para cambiarlo
  const items = usePickupDraftStore((s) => s.items);
  const toggleCategory = usePickupDraftStore((s) => s.toggleCategory);
  const setQuantity = usePickupDraftStore((s) => s.setQuantity);

  // mientras carga muestra cajas grises
  if (!hydrated) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
    );
  }

  // ids elegidos, cantidad y puntos que va a ganar
  const selectedIds = items.map((i) => i.categoryId);
  const quantity = items[0]?.quantity;
  const points = estimatePoints(selectedIds, categories);
  const hasItems = items.length > 0;

  return (
    <div className="flex flex-col gap-6">
      {/* tarjetas de categorias, al tocar se marca o desmarca */}
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-lg font-semibold">¿Qué vas a entregar?</legend>
        {categories.map((c) => {
          const selected = selectedIds.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={selected}
              onClick={() => toggleCategory(c.id)}
              className={cn(
                "rounded-card flex items-center gap-3 border bg-white p-4 text-left transition-colors",
                selected ? "border-brand-700 ring-brand-100 ring-2" : "border-line hover:border-brand-300",
              )}
            >
              <CategoryIcon slug={c.slug} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{c.name}</span>
                <span className="text-ink-500 block text-sm">{c.description}</span>
              </span>
              <span className="text-brand-700 text-xs font-bold whitespace-nowrap">+{c.pointsReward}</span>
            </button>
          );
        })}
      </fieldset>

      {/* cantidad, se habilita cuando hay al menos un residuo */}
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-lg font-semibold">Cantidad aproximada</legend>
        <div className="flex flex-wrap gap-2">
          {QUANTITIES.map((q) => (
            <Chip
              key={q}
              selected={quantity === q}
              disabled={!hasItems}
              onClick={() => setQuantity(q)}
              className="disabled:cursor-not-allowed disabled:opacity-50"
            >
              {QUANTITY_LABEL[q]}
            </Chip>
          ))}
        </div>
        {!hasItems && <p className="text-ink-500 text-sm">Primero elige al menos un residuo.</p>}
      </fieldset>

      {/* aviso de puntos */}
      {points > 0 && (
        <div className="bg-brand-50 text-brand-700 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold">
          <Leaf className="size-5" aria-hidden />
          Ganarás +{formatPoints(points)} EcoPuntos cuando la entreguemos
        </div>
      )}

      {/* continuar solo si eligio algo */}
      {hasItems ? (
        <ButtonLink
          href="/agendar/fecha"
          size="lg"
          fullWidth
          icon={<ArrowRight className="size-5" aria-hidden />}
          className="flex-row-reverse"
        >
          Continuar
        </ButtonLink>
      ) : (
        <Button size="lg" fullWidth disabled>
          Continuar
        </Button>
      )}
    </div>
  );
}
