# Tierra Coffee · Web

Sitio web de Tierra Coffee. Next.js 16 (App Router, Cache Components), TypeScript y Tailwind CSS v4.
Reglas del repo y de marca: [AGENTS.md](AGENTS.md) y [docs/](docs/README.md).

## Desarrollo

```bash
npm install
cp .env.example .env.local
npm run dev
npm test            # Vitest (src/**/*.test.ts)
npm run typecheck   # tsc --noEmit
```

`dev` y `build` copian antes `brand-assets/` a `public/brand/` (`npm run brand:sync`). `public/brand/` está en `.gitignore`: la fuente de verdad sigue siendo `brand-assets/`.

## Fases

1. Menú publicado (`/menu`).
2. Sitio institucional: inicio, nosotros (misión, visión, principios), contacto.
3. Integración con Toast POS: menú sincronizado y recepción de órdenes.

## Arquitectura (Clean Architecture)

```
src/
├── core/                 Dominio + casos de uso. TypeScript puro, sin Next/React.
│   ├── shared/           Money (centavos), DomainError
│   ├── menu/             domain/ (entidades, puerto MenuRepository) · application/ (getMenu)
│   ├── establishment/    domain/ (Establishment, puerto) · application/
│   └── ordering/         domain/ (Order, puerto OrderGateway) · application/ (placeOrder)
├── infrastructure/       Adaptadores que implementan los puertos
│   ├── local/            Contenido local (data/*.data.ts)
│   └── toast/            Adaptadores Toast POS (pendientes, fase 3)
├── di/container.ts       Composition root: elige qué adaptador usa cada puerto
├── config/               env.ts (variables de servidor) · site.ts (navegación, idioma)
├── proxy.ts              Contenido por dominio: Coming Soon (ver abajo)
├── presentation/         UI
│   ├── data/             Loaders con "use cache" + cacheTag
│   ├── components/       brand/ (Logo) · ui/ · layout/ · menu/ · establishment/
│   └── lib/              Formateo, etiquetas de caché
└── app/                  Rutas (capa delgada)
```

**Regla de dependencias:** `app → presentation → di → core ← infrastructure`. ESLint impide que `src/core` importe Next, React o capas externas.

### Marca en el código

- `src/app/globals.css` importa `brand-assets/tokens/tokens.css` y expone utilidades: `bg-aqua`, `text-crimson`, `text-ink`, `text-ink-muted`, `border-line`, `bg-tint`. No se escriben hex en componentes.
- Tipografía: Satoshi variable (`src/app/fonts/`), cargada con `next/font/local` en `src/app/layout.tsx`. Licencia ITF Free Font License (`src/app/fonts/Satoshi-LICENSE.txt`): permite autoalojarla en el sitio, pero **no redistribuirla**; el repositorio debe ser privado.
- `<Logo variant="principal|secundario|isotipo" color="…" />` usa los SVG oficiales y respeta el ancho mínimo (75.6 px).
- Los datos del negocio que faltan se muestran con `<Todo>` (borde rojo punteado) en vez de inventarlos.

### Coming Soon por dominio

`src/proxy.ts` (Proxy de Next 16, antes "middleware") decide qué se ve según el dominio. Toma el dominio de `x-forwarded-host` (lo manda Vercel), con `host` como respaldo, sin puerto y en minúsculas.

| Dominio | `COMING_SOON` | Resultado |
|---|---|---|
| `tierracoffee.com`, `www.tierracoffee.com` | activo | Cualquier ruta muestra `/coming-soon` (rewrite: la URL no cambia). Header `X-Coming-Soon: on` |
| `tierracoffee.com`, `www.tierracoffee.com` | apagado | Sitio completo. Header `X-Coming-Soon: off` |
| `*.vercel.app` (producción y previews) | cualquiera | Sitio completo, con `X-Robots-Tag: noindex` |
| Otros (localhost, etc.) | cualquiera | Sitio completo |

- `COMING_SOON` acepta `true`, `TRUE`, `"true"`, `1` (con o sin comillas y espacios). Vacía, `false` o ausente = sitio completo.
- El matcher excluye `_next/` y toda ruta con extensión (imágenes, CSS, JS, fuentes, favicon, robots.txt), así los assets del cover cargan. Debe quedar `"/((?!_next/|.*\\..*).*)"` en el código: sin el doble backslash el proxy deja de correr en casi todas las rutas (lo cubre `src/proxy.test.ts`).
- La página vive en `src/app/coming-soon/page.tsx`, fuera del grupo `(site)`, sin header ni footer.
- En Vercel la variable va en el entorno **Production** y necesita un redeploy para aplicarse. Para confirmar: `curl -sI https://tierracoffee.com | grep -i x-coming-soon`.

Probar en local con un build de producción (simula el dominio con el header `Host`):

```bash
npm run build
COMING_SOON=true npx next start -p 3100
curl -sI http://localhost:3100/menu -H "Host: tierracoffee.com"       # X-Coming-Soon: on, muestra el cover
curl -sI http://localhost:3100/menu -H "Host: tierra-web.vercel.app"  # sitio completo, X-Robots-Tag: noindex
```

### Pasar a Toast

Variables en `.env.example`: `MENU_SOURCE=toast` y `ORDER_PROVIDER=toast`. Falta implementar `src/infrastructure/toast/*` y un webhook que llame a `revalidateTag("menu", "max")`.
