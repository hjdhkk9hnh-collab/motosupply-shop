# MotoSupply

Next.js 15 store for Yamaha, Honda, Kymco and SYM parts. No OEM finder, no diagrams, no demo data.

- Storefront: home, brand pages (only categories that have products), maintenance kits, plastic kits, product pages, search, cart, checkout (cash), order tracking. Hebrew / Arabic / English with RTL.
- Admin (`/admin`, Hebrew): products (multi-image upload), kits, brands / models / years / categories, banner, orders, coupons and sale prices, settings, 3D assets.
- 3D: `@google/model-viewer`. The viewer appears for a model ONLY after a licensed `.glb` is uploaded in `/admin/3d`. Nothing is bundled.

## Environment variables
`DATABASE_URL` (Postgres, e.g. Neon), `ADMIN_PASSWORD`, `SESSION_SECRET` (32+ chars), optional `NEXT_PUBLIC_SITE_URL`.
Without `DATABASE_URL` an embedded in-memory database is used (data is lost on restart: development only).

## Checks
`rm -rf /tmp/ms-test && PGLITE_DIR=/tmp/ms-test npx tsx scripts/selftest.ts`
