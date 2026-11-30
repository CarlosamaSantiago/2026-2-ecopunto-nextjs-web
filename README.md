# EcoPunto Web · Next.js

Front de **EcoPunto** (Equipo Pandas): te dice en segundos dónde desechar bien tus pilas, electrónicos y aceite usado en Cali, agenda recolecciones a domicilio y acumula EcoPuntos.

Consume el API de [`2026-2-ecopunto-nestjs-api`](../2026-2-ecopunto-nestjs-api).

Taller Frontend Next.js · Computación en Internet III · 2026-2

**Integrantes:** Santiago Carlosama · Joshua · María José

> 📐 Cómo está armado (auth, roles, estado, estructura, recetas): **[ARCHITECTURE.md](./ARCHITECTURE.md)**

---

## ✨ Qué hace la app

Tres roles, cada uno con su propia navegación:

- **Ciudadano** (`citizen`): app móvil con barra inferior. Encuentra el punto más cercano, agenda recolecciones, gana EcoPuntos y los canjea.
- **Operador** (`operator`): panel con menú lateral. Avanza las recolecciones asignadas y registra entregas en su punto.
- **Administrador** (`admin`): panel con menú lateral. Gestiona usuarios y roles, categorías, puntos, cupones y recolecciones.

| Ruta                                               | Qué se hace                                                                          | Rol      | Responsable |
| -------------------------------------------------- | ------------------------------------------------------------------------------------ | -------- | ----------- |
| `/login` · `/registro` · `/login/2fa`              | Iniciar sesión, crear cuenta y segundo paso con código TOTP                          | público  | Santiago    |
| `/inicio`                                          | Recomendador: mapa y lista de puntos cercanos según la ubicación y la categoría      | todos    | Joshua      |
| `/buscar` · `/puntos`                              | Búsqueda por nombre o barrio, y lista paginada con filtros de categoría y verificado | todos    | Joshua      |
| `/puntos/[id]` · `/puntos/[id]/como-llegar`        | Detalle (horario, qué recibe, sello verificado) y cómo llegar (Google Maps o Waze)   | todos    | Joshua      |
| `/agendar` · `/agendar/fecha`                      | Agendar una recolección a domicilio en 2 pasos                                       | todos    | María José  |
| `/recolecciones` · `/recolecciones/[id]`           | Mis recolecciones (paginadas y filtradas) y seguimiento por estados                  | todos    | María José  |
| `/recompensas`                                     | Saldo, nivel, impacto ambiental y canje de cupones                                   | todos    | María José  |
| `/notificaciones`                                  | Notificaciones; la campana muestra un punto si hay sin leer                          | todos    | María José  |
| `/perfil` · `/perfil/editar` · `/perfil/historial` | Perfil, editar datos e historial de EcoPuntos                                        | todos    | Santiago    |
| `/perfil/seguridad`                                | Activar o desactivar la verificación en dos pasos (QR)                               | todos    | Santiago    |
| `/perfil/direcciones`                              | CRUD de mis direcciones, con una predeterminada                                      | todos    | Joshua      |
| `/operador`                                        | Recolecciones asignadas y avance de estados                                          | operator | María José  |
| `/operador/entregas`                               | Registrar la entrega de un ciudadano en el punto (da EcoPuntos)                      | operator | Joshua      |
| `/admin` · `/admin/usuarios/**`                    | Resumen, usuarios: buscar, asignar roles, activar o desactivar                       | admin    | Santiago    |
| `/admin/categorias`                                | CRUD de categorías de residuos                                                       | admin    | Santiago    |
| `/admin/puntos/**`                                 | CRUD de puntos con mapa y horario, sello de verificado                               | admin    | Joshua      |
| `/admin/recompensas/**`                            | CRUD de cupones                                                                      | admin    | María José  |
| `/admin/recolecciones`                             | Todas las recolecciones y asignación de operador                                     | admin    | María José  |

El detalle de autenticación, autorización y gestión del estado está en el **informe de funcionalidades** (se entrega en Intu) y en [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## 🚀 Arrancar en local

**Primero levanten el backend** (`2026-2-ecopunto-nestjs-api`: `pnpm db:up`, `pnpm start:dev`, `pnpm seed`).

```bash
pnpm install

cp .env.example .env.local              # Mac / Git Bash
Copy-Item .env.example .env.local       # Windows PowerShell

pnpm dev                                # http://localhost:3000
```

| Rol                 | Correo                 | Contraseña                                                             |
| ------------------- | ---------------------- | ---------------------------------------------------------------------- |
| admin               | `admin@ecopunto.co`    | `Ecopunto123`                                                          |
| operator            | `operador@ecopunto.co` | `Ecopunto123`                                                          |
| citizen             | `camila@ecopunto.co`   | `Ecopunto123`                                                          |
| citizen con **2FA** | `dosfa@ecopunto.co`    | `Ecopunto123` + código (clave TOTP `JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP`) |

## 🧪 Pruebas

```bash
pnpm test                                # unitarias (Vitest)
pnpm test:cov                            # con cobertura

pnpm exec playwright install chromium    # una sola vez
pnpm test:e2e                            # E2E (necesita el backend con seed)
pnpm test:e2e --grep-invert @backend     # E2E que no necesitan backend
```

## 📜 Scripts

| Script                                         | Qué hace                        |
| ---------------------------------------------- | ------------------------------- |
| `pnpm dev`                                     | servidor de desarrollo en :3000 |
| `pnpm build` · `pnpm start`                    | producción                      |
| `pnpm lint` · `pnpm typecheck` · `pnpm format` | calidad                         |

## 🛟 Problemas comunes

| Síntoma                                         | Solución                                                                                                      |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| "No pudimos conectarnos con EcoPunto"           | El backend no está corriendo en :4000 o `API_URL` está mal en `.env.local`.                                   |
| Login funciona pero me saca a /login            | El token venció (2h) o reiniciaron el backend con otro `JWT_SECRET`: vuelvan a entrar.                        |
| Error de build _"blocking-prerender"_           | Envuelvan el componente que usa cookies/`usePathname` en `<Suspense>` (ver ARCHITECTURE §5).                  |
| El mapa sale gris                               | Falta internet para los mapas de OpenStreetMap, o importaron `PointsMap` directo en vez de `PointsMapLoader`. |
| Windows: Git marca todos los archivos cambiados | `git config --global core.autocrlf input`                                                                     |

---

## ☁️ Despliegue

Vercel + GitHub Actions. Paso a paso: **[docs/DEPLOY.md](./docs/DEPLOY.md)**.

## 📋 Entrega

- **URL desplegada:** _pendiente_ (pasos en [docs/DEPLOY.md](./docs/DEPLOY.md)).
- **Backend que consume:** API REST [`2026-2-ecopunto-nestjs-api`](https://github.com/CarlosamaSantiago/2026-2-ecopunto-nestjs-api).
- **Informe de funcionalidades:** se entrega en Intu (autenticación, autorización, gestión del estado y funcionalidades por rol).
- **Credenciales de prueba:** las de la tabla de arriba (las crea el seed del backend).

### Estado de las pruebas (1 de diciembre)

Medido sobre `main`, con el API REST real y su seed:

| Verificación                   | Resultado              |
| ------------------------------ | ---------------------- |
| `pnpm lint` · `pnpm typecheck` | sin errores            |
| `pnpm test` (Vitest)           | 122 pruebas en verde   |
| `pnpm test:e2e` (Playwright)   | 39 pruebas en verde    |
| `pnpm build`                   | compila las 33 páginas |

### Funcionalidades no alcanzadas

- **Asignar el operador de un punto desde el formulario de admin.** El backend lo permite (`operatorId`), pero el formulario de puntos todavía no tiene el selector. Por ahora el operador del punto se define en el seed.
- **"Mis puntos" del operador.** El API no tiene un endpoint que devuelva los puntos de un operador, así que en `/operador/entregas` el selector muestra todos los puntos; si elige uno que no opera, se muestra el error del backend (403).
- **Mapa sin conexión.** Los mosaicos de OpenStreetMap necesitan internet; sin conexión el mapa se ve gris, aunque los pines y la lista funcionan.

### Dificultades

- **Next 16 con `cacheComponents`.** Las páginas que leen cookies o `searchParams` tienen que quedar dentro de un `<Suspense>` (lo damos con `loading.tsx`); si no, el build falla con _blocking-prerender_. En desarrollo Next todavía muestra el aviso _"uncached data during prerendering"_ en las páginas protegidas, pero no afecta el build ni el funcionamiento.
- **Horarios y zona horaria.** El servidor puede correr en UTC, pero los horarios de los puntos están en hora de Cali. Tanto el backend como el front calculan "abierto ahora" con `America/Bogota`.
- **Coordinar el trabajo en paralelo.** Cada persona trabajó en ramas propias sobre el mismo contrato del API (`types/api.ts` y `lib/api/*`), así que hubo que integrar varias ramas al final y probar todo junto contra el backend real.
- **Detalles que solo aparecieron con el API real**, por ejemplo un `PATCH` con cuerpo `null` que el backend rechazaba, o un toast que salía dos veces por el doble efecto de `StrictMode`. Los E2E de Playwright contra el API fueron los que los detectaron.
