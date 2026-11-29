"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Spinner } from "@/components/ui/Spinner";
import { useMapFilterStore } from "@/store/map-filter.store";
import { CategoryFilterChips } from "./CategoryFilterChips";

/**
 * 👤 Joshua — Buscar (Figma 15 Buscar A/B/C).
 * El texto y la categoría viven en la URL (?search=&category=) para que el
 * Server Component pinte los resultados. La categoría también se sincroniza con
 * useMapFilterStore: si vienes del inicio con "Aceite" elegido, Buscar arranca igual.
 */
export function SearchBar({ debounceMs = 350 }: { debounceMs?: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  const storeCategory = useMapFilterStore((s) => s.category);
  const setStoreCategory = useMapFilterStore((s) => s.setCategory);

  const [text, setText] = useState(params.get("search") ?? "");
  const category = params.get("category") ?? "todos";
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const push = (next: { search?: string; category?: string }) => {
    const sp = new URLSearchParams(params);
    for (const [key, value] of Object.entries(next)) {
      if (value && value !== "todos") sp.set(key, value);
      else sp.delete(key);
    }
    sp.delete("page"); // cambiar el filtro vuelve a la página 1
    startTransition(() => router.replace(`${pathname}?${sp}`, { scroll: false }));
  };

  // Primera visita sin ?category: usa la que el usuario eligió en el inicio.
  useEffect(() => {
    if (!params.get("category") && storeCategory !== "todos") push({ category: storeCategory });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const onChangeText = (value: string) => {
    setText(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => push({ search: value.trim() }), debounceMs);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <label htmlFor="search" className="sr-only">
          Buscar puntos
        </label>
        <Search
          className="text-ink-500 pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2"
          aria-hidden
        />
        <input
          id="search"
          type="search"
          autoFocus
          value={text}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder="Nombre, barrio o dirección"
          className="border-line text-ink-900 placeholder:text-ink-300 focus:border-brand-600 focus:ring-brand-100 w-full rounded-xl border bg-white py-3 pr-11 pl-12 text-[15px] focus:ring-2 focus:outline-none"
        />
        <span className="absolute top-1/2 right-3 -translate-y-1/2">
          {pending ? (
            <Spinner className="text-brand-700" />
          ) : text ? (
            <button
              type="button"
              aria-label="Borrar búsqueda"
              onClick={() => {
                setText("");
                push({ search: "" });
              }}
              className="text-ink-500 hover:bg-sand grid size-7 place-items-center rounded-full"
            >
              <X className="size-4" aria-hidden />
            </button>
          ) : null}
        </span>
      </div>

      <CategoryFilterChips
        value={category}
        onChange={(value) => {
          setStoreCategory(value);
          push({ category: value });
        }}
      />
    </div>
  );
}
