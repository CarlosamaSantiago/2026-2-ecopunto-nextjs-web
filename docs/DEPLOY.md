# Despliegue del front (Vercel) y pipelines

👤 Santiago · Criterio "Despliegue 10%": app en la nube + pipelines que prueban y despliegan.

## Pipelines (GitHub Actions, `.github/workflows/ci.yml`)

| Job           | Qué hace                                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------------------------- |
| `test`        | lint · typecheck · unit + cobertura · E2E que no necesitan el API                                             |
| `e2e-backend` | clona `2026-2-ecopunto-nestjs-api` (main), levanta Postgres + el API, y corre **todos** los E2E de Playwright |

## Despliegue continuo (Vercel, ~5 min)

1. https://vercel.com → **Add New → Project** → importar `2026-2-ecopunto-nextjs-web` (Framework: Next.js; Vercel detecta pnpm solo).
2. **Environment Variables**: `API_URL` = `https://<api-en-render>.onrender.com/api`.
3. **Deploy**. Desde ahí: cada push a `main` despliega a producción y cada PR tiene su URL de preview.
4. Copiar la URL de producción (ej. `https://ecopunto-web.vercel.app`) y agregarla a `CORS_ORIGINS` del API en Render.
5. (Recomendado) GitHub → Settings → Branches → regla para `main`: _Require status checks_: `test` y `e2e-backend`.

## Notas

- El API en Render (plan gratis) se duerme tras 15 min: antes de la sustentación abran `/api/health` para despertarlo.
- `API_URL` solo la usa el servidor de Next (las llamadas al API nunca salen del navegador), así que no necesita el prefijo `NEXT_PUBLIC_`.
