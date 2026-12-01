# EcoPunto Web · Next.js

Front de **EcoPunto** (Equipo Pandas): te dice en segundos dónde desechar bien tus pilas, electrónicos y aceite usado en Cali, agenda recolecciones a domicilio y acumula EcoPuntos.

Consume el API de [`2026-2-ecopunto-nestjs-api`](../2026-2-ecopunto-nestjs-api).

Taller Frontend Next.js · Computación en Internet III · 2026-2

**Integrantes:** Santiago Carlosama · Joshua · María José

> 📐 Cómo está armado (auth, roles, estado, estructura, recetas): **[ARCHITECTURE.md](./ARCHITECTURE.md)**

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

## 📋 Entrega (completar al final)

- **URL desplegada:** _pendiente_
- **Funcionalidades no alcanzadas / dificultades:** _pendiente_
