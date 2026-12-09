# Gym Glo — Client-Side Headless Shopify Storefront

Gym Glo is a pure client-side React + Vite SPA that communicates directly from the browser with the **Shopify Storefront GraphQL API** (`https://prq6a4-gj.myshopify.com/api/2026-10/graphql.json`), built for zero-backend static deployment on Vercel (`gymglo.vercel.app`).

## Environment Variables

Copy `.env.example` to `.env` for local overrides or configure in **Vercel → Project Settings → Environment Variables**:

| Variable | Description |
| --- | --- |
| `VITE_SHOPIFY_STORE_DOMAIN` | Shopify store domain (defaults to `prq6a4-gj.myshopify.com`) |
| `VITE_SHOPIFY_STOREFRONT_API_VERSION` | Storefront GraphQL API version (defaults to `2026-10`) |
| `VITE_SHOPIFY_STOREFRONT_PUBLIC_TOKEN` | Optional **public** Storefront API token (safe for browser; enables inline customer sign-in/register). Also reads `NEXT_PUBLIC_SHOPIFY_STOREFRONT_PUBLIC_TOKEN`. |
| `VITE_SITE_URL` | Canonical public URL (`https://gymglo.vercel.app`) |

> **Security:** Never expose `SHOPIFY_STOREFRONT_PRIVATE_TOKEN` or Admin tokens (`shpat_*`) in Vite/browser environment variables. Catalog, collections, search, recommendations, and Shopify Cart creation/checkout (`cartCreate`, `cartLinesAdd`, `cartLinesUpdate`, `cartLinesRemove`, `cartDiscountCodesUpdate`) work directly via Shopify's tokenless Storefront API.

## Development & Build

```bash
npm install
npm run dev      # Starts Vite dev server on port 3000
npm run lint     # TypeScript typecheck
npm test         # Unit tests via tsx --test
npm run build    # Static production build into dist/
```

## Vercel Deployment

- Framework preset: **Vite**
- Build command: `npm run build`
- Output directory: `dist`
- SPA routing fallback is configured in `vercel.json` so deep links (`/collections/*`, `/products/*`, `/search`, `/cart`, `/checkout`, `/account`) resolve cleanly.
