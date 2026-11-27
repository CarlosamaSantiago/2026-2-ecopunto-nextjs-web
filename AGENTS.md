<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Reglas del proyecto EcoPunto Web

Lean **[ARCHITECTURE.md](./ARCHITECTURE.md)** antes de escribir código.

- Llamadas al API SOLO desde el servidor, con las funciones de `lib/api/*` (nunca `fetch` al backend desde un Client Component).
- Formularios: Server Action + Zod (`lib/validation`) + `FormState` + `useActionState` + `useActionToast`.
- Prohibido `window.alert` / `window.confirm`: usar toasts (`sonner`) y `<ConfirmDialog>`.
- Colores y tipografías solo con los tokens de `app/globals.css` (`bg-brand-700`, `text-ink-500`...).
- Rutas protegidas: registrar en `lib/routes.ts` + `requireUser()`/`requireRole()` en la página.
- Con `cacheComponents`, todo lo que lea cookies/`usePathname` va dentro de `<Suspense>`.
- Textos de la UI en español. Gestor de paquetes: **pnpm**.
