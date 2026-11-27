# Arquitectura — EcoPunto Web (Next.js)

> Front de EcoPunto que consume el API REST **`2026-2-ecopunto-nestjs-api`** (puerto 4000).
> Diseño: Figma "EcoPunto – Prototipo (Equipo Pandas)". El contrato del API está en el `ARCHITECTURE.md` del backend (§9).

## 1. Stack

| Pieza       | Elección                                                    | Nota                                              |
| ----------- | ----------------------------------------------------------- | ------------------------------------------------- |
| Framework   | Next.js **16.4** (App Router, Turbopack, `cacheComponents`) | Mismo setup de `2026-2-nextjs-basics`             |
| UI          | React 19 + Tailwind CSS v4                                  | Tokens del Figma en `app/globals.css`             |
| Íconos      | `lucide-react`                                              | Son los mismos del Figma                          |
| Tipografías | Lora (títulos) + Inter (texto), autoalojadas                | `@fontsource-variable/*`: compila sin internet    |
| Estado      | **Zustand**                                                 | sesión, borrador de recolección, filtros del mapa |
| HTTP        | axios **solo en el servidor** (`server-only`)               | el JWT nunca llega a JS del navegador             |
| Validación  | **Zod**                                                     | mismos mensajes y reglas que los DTOs del backend |
| Toasts      | `sonner`                                                    | nada de `window.alert` (lo revisa el profe)       |
| Mapa        | Leaflet + react-leaflet + OpenStreetMap                     | gratis, sin API key                               |
| Tests       | Vitest + Testing Library (unit) · Playwright (E2E)          |                                                   |

## 2. Cómo fluye todo

```mermaid
flowchart LR
  B[Navegador] -->|1. request| P[proxy.ts<br/>¿hay cookie? ¿tiene el rol?]
  P -->|2. render| SC[Server Component<br/>requireUser / requireRole]
  SC -->|3. lib/api/*  + Bearer| API[(API Nest :4000)]
  B -->|form submit| SA[Server Action<br/>Zod -> lib/api -> revalidatePath]
  SA --> API
  SC -->|SessionLoader| Z[Zustand session.store]
  Z --> CC[Client Components<br/>RoleGate, BottomNav...]
```

1. **`proxy.ts`** (antes `middleware`): si no hay cookie `token` en una ruta privada → `/login?from=`. Si no tiene el rol (`/admin`, `/operador`) → `/inicio`. Las reglas viven en **`lib/routes.ts`**.
2. **Server Components** (páginas): llaman `requireUser()` / `requireRole()` y piden datos con `lib/api/*`.
3. **Server Actions** (`actions.ts` junto a cada página): validan con Zod, llaman al API, devuelven `FormState` o hacen `redirect()`.
4. **Zustand**: `<SessionLoader>` (servidor) lee la cookie y llena `useSessionStore` para los componentes cliente.

### Autenticación (JWT en cookie httpOnly)

```mermaid
sequenceDiagram
  participant U as Usuario
  participant N as Next (Server Action)
  participant A as API Nest
  U->>N: submit login (email, password)
  N->>N: Zod valida
  N->>A: POST /auth/login
  A-->>N: { user, token } | { requiresTwoFactor, tempToken }
  alt 2FA activo
    N-->>U: cookie tfa_token (5 min) + redirect /login/2fa
  else
    N-->>U: cookie token (httpOnly, 2h) + redirect a ?from (si tiene permiso) o /inicio
  end
```

- La cookie es **httpOnly**: JavaScript del navegador no puede leerla (protege de XSS).
- El front **decodifica** el payload (`lib/jwt.ts`) solo para mostrar nombre/roles. **No verifica la firma**: eso lo hace el backend en cada request.
- **Logout**: llama `POST /auth/logout` (invalida el token en el backend) y borra la cookie.

### Autorización (3 capas)

| Capa | Dónde                                                | Qué hace                                                           |
| ---- | ---------------------------------------------------- | ------------------------------------------------------------------ |
| 1    | `proxy.ts` + `lib/routes.ts`                         | redirige antes de renderizar                                       |
| 2    | `requireUser()` / `requireRole()` (`lib/session.ts`) | cada página lo llama al inicio                                     |
| 3    | Backend                                              | valida JWT + rol en cada endpoint (la única que de verdad importa) |
| UI   | `<RoleGate roles={["admin"]}>`                       | muestra/oculta botones y links según el rol                        |

### Gestión de estado (Zustand)

| Store                         | Para qué                                                                          | Dueño      |
| ----------------------------- | --------------------------------------------------------------------------------- | ---------- |
| `store/session.store.ts`      | usuario + roles (auth centralizada)                                               | Santiago   |
| `store/map-filter.store.ts`   | categoría elegida + ubicación (inicio, mapa, buscar)                              | Joshua     |
| `store/pickup-draft.store.ts` | borrador de "Agendar recolección" entre paso 1 y 2 (persistido en sessionStorage) | María José |

Los **datos del servidor** (puntos, recolecciones...) NO van en Zustand: se piden en Server Components y se refrescan con `revalidatePath()` después de cada Server Action.

## 3. Estructura

```
app/
├── (public)/page.tsx            ✅ 01 Bienvenida
├── (auth)/                      login ✅ · registro ✅ · login/2fa 🚧 · actions.ts ✅
├── (app)/                       app del ciudadano (layout mobile + BottomNav)
│   ├── inicio/                  02 Inicio (mapa ✅, lista 🚧)        👤 Joshua
│   ├── buscar/ puntos/ puntos/[id]/ puntos/[id]/como-llegar/     👤 Joshua
│   ├── perfil/direcciones/                                         👤 Joshua
│   ├── agendar/ agendar/fecha/                                     👤 María José
│   ├── recolecciones/ recolecciones/[id]/                          👤 María José
│   ├── recompensas/ notificaciones/                                👤 María José
│   └── perfil/ perfil/editar/ perfil/seguridad/                    👤 Santiago
├── (admin)/admin/               panel admin (layout escritorio)
│   ├── page · usuarios/ · categorias/                              👤 Santiago
│   ├── puntos/ (lista, nuevo, [id]/editar)                         👤 Joshua
│   └── recompensas/ (lista, nuevo, [id]/editar) · recolecciones/   👤 María José
└── (operator)/operador/         recolecciones asignadas 👤 María José · entregas 👤 Joshua
components/
├── ui/        Button, Field (TextField/Select/TextArea/FormError), Card/Badge/VerifiedBadge,
│              Chip, Pagination, ConfirmDialog, EmptyState, Spinner/Skeleton, SubmitButton, useActionToast
├── layout/    BottomNav, PageHeader, PanelShell, Brand, TodoScreen (🗑️ borrar al implementar)
├── session/   SessionLoader, SessionSync, RoleGate, LogoutButton
├── auth/ map/ points/ pickups/ rewards/ profile/ admin/
lib/
├── api/       client.ts (axios + ApiError) · auth · users · points · pickups   ← contrato con el backend
├── session.ts cookie + requireUser/requireRole
├── jwt.ts     decodificar payload (servidor, cliente y proxy)
├── routes.ts  reglas de acceso por ruta
├── validation/*.schema.ts   Zod
├── form-state.ts            forma estándar de respuesta de Server Actions
└── utils.ts   cn(), formatCOP, formatKm, labels en español de los enums
store/         Zustand
types/api.ts   tipos del API (espejo de las entidades del backend)
tests/unit/    Vitest
e2e/           Playwright
```

## 4. Receta: una pantalla con formulario (CRUD)

```tsx
// app/(admin)/admin/puntos/actions.ts
"use server";
export async function createPointAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireRole("admin");
  const parsed = pointSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  try {
    await createPoint(parsed.data);
  } catch (e) {
    return { message: toUserMessage(e) }; // el error del backend, en español
  }
  revalidatePath("/admin/puntos");
  redirect("/admin/puntos");
}

// components/admin/PointForm.tsx
("use client");
const [state, action] = useActionState(createPointAction, initialFormState);
useActionToast(state); // toast de éxito/error
<form action={action}>
  <TextField name="name" label="Nombre" error={state.errors?.name} />
  <SubmitButton>Guardar</SubmitButton>
</form>;
```

Checklist del taller para cada lista/formulario:

- [ ] Lista con `<Pagination>` (por URL `?page=`).
- [ ] Validación con Zod + error bajo cada campo (`TextField error=`).
- [ ] Errores del API con `<FormError>` o toast (nunca `alert`).
- [ ] Eliminar con `<ConfirmDialog>` (nunca `confirm`).
- [ ] Botones/links por rol con `<RoleGate>`.
- [ ] `loading.tsx` / `<Skeleton>` y `<EmptyState>`.

## 5. Gotchas de Next 16 (ya los resolvimos, no los rompan)

- **`cacheComponents: true`**: leer cookies/`usePathname()` exige estar dentro de `<Suspense>`. Por eso los layouts envuelven `<SessionLoader>` y `<BottomNav>` y cada grupo tiene `loading.tsx`. Si el build dice _"blocking-prerender"_, envuelvan ese componente en `<Suspense>`.
- `params` y `searchParams` son **Promises**: `const { id } = await params;`
- Tipos `PageProps<"/ruta">` / `LayoutProps<"/">` los genera `next typegen` (ya corre en `pnpm typecheck`, `dev` y `build`).
- `redirect()` dentro de `try/catch`: llamen `unstable_rethrow(error)` en el catch.
- Leaflet usa `window`: siempre `<PointsMapLoader>` (carga con `ssr: false`).
- Next agrega su propio `role="alert"` (route announcer): en Playwright busquen alerts dentro del `form`.

## 6. Tests

- **Unit** (`tests/unit/*.test.ts(x)`): lógica pura, stores y componentes cliente. No se pueden testear Server Components async con Vitest.
- **E2E** (`e2e/*.spec.ts`): flujos completos. Los que necesitan el API llevan `@backend` en el nombre del `describe`.
- Cada quien escribe los de SUS pantallas (ver PLAN del equipo).

## 7. Git y despliegue

- Mismo flujo que el backend: `feat/<pantalla>`, PR a `develop`, CI verde, 1 aprobación.
- Despliegue: **Vercel** (conectar el repo) con `API_URL=<url del backend desplegado>/api`. El backend debe incluir la URL de Vercel en `CORS_ORIGINS`.
