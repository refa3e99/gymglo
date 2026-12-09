# Gym Glo — Headless Shopify Sportswear Platform

Gym Glo is a modern headless Shopify sportswear storefront featuring server-side Shopify Storefront GraphQL integration, HTTP-only signed cookie cart & customer sessions, faceted collection filtering, real-time product search, Schema.org SEO metadata, and a zero-config Preview Catalog mode.

## Environment Variables

Copy `.env.example` to `.env` and populate your Shopify credentials:

| Variable | Where to find it |
| --- | --- |
| `SHOPIFY_STORE_DOMAIN` | Your Shopify store domain (e.g. `gym-glo.myshopify.com`) |
| `SHOPIFY_STOREFRONT_ACCESS_TOKEN` | Shopify Admin → Settings → Apps and sales channels → Develop apps → Storefront API access token |
| `SHOPIFY_STOREFRONT_API_VERSION` | Storefront API version (default: `2025-01`) |
| `SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID` | Shopify Admin → Settings → Customer accounts → Headless channel |
| `SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_SECRET` | Generated alongside the Customer Account client ID |
| `VITE_SITE_URL` | Canonical origin URL for OpenGraph and sitemaps |

When `SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_ACCESS_TOKEN` are unset, the Express backend automatically runs in **Preview Catalog Mode** so all cart, filtering, search, and account flows can be verified end-to-end.

## Development & Build

```bash
npm install
npm run dev      # Starts Express + Vite SSR/API server on port 3000
npm run lint     # TypeScript strict typecheck
npm test         # Unit tests via tsx --test
npm run build    # Production bundle
```

## Security & Cart Persistence

- Shopify Storefront tokens remain strictly server-side in `server/shopifyService.ts`.
- Cart IDs (`gg_cart_id`) and customer tokens (`gg_customer_token`) are stored in HMAC-signed `HttpOnly` cookies.
- Mutating `/api/*` routes enforce origin/header verification and Zod payload validation.
- Discount test code in preview mode: `GLO15` (15% off).
- Preview athlete account: `alex@gymglo.fit` / `GymGlo2026!`.
