import { Search } from "lucide-react";

/** 👤 Joshua — búsqueda simple por GET (?search=): funciona sin JS. */
export function AdminSearch({ defaultValue, placeholder }: { defaultValue?: string; placeholder: string }) {
  return (
    <form role="search" className="flex gap-2">
      <label htmlFor="admin-search" className="sr-only">
        Buscar
      </label>
      <div className="relative flex-1">
        <Search
          className="text-ink-500 pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          aria-hidden
        />
        <input
          id="admin-search"
          name="search"
          type="search"
          defaultValue={defaultValue}
          placeholder={placeholder}
          className="border-line focus:border-brand-600 focus:ring-brand-100 h-11 w-full rounded-xl border bg-white pr-3 pl-9 text-sm focus:ring-2 focus:outline-none"
        />
      </div>
      <button
        type="submit"
        className="bg-brand-700 hover:bg-brand-800 h-11 rounded-xl px-4 text-sm font-semibold text-white"
      >
        Buscar
      </button>
    </form>
  );
}
