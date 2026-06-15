# Mithas Sweet House

A premium full-stack website for Mithas Sweet House — a local Indian sweet shop. Customers can browse sweets, place orders, track them, and leave reviews. Admins manage the menu, gallery, orders, reviews, and site settings.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at /api)
- `pnpm --filter @workspace/mithas run dev` — run the frontend (Vite dev server)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PROXY_URL`, `CLERK_SECRET_KEY` — Clerk auth

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite 7 + Tailwind CSS 4 + Wouter routing + Framer Motion + shadcn/ui
- API: Express 5 + Clerk Express middleware
- DB: PostgreSQL + Drizzle ORM
- Auth: Clerk (Replit-managed), `@clerk/react` + `@clerk/express`
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth for all routes)
- `lib/db/src/schema/` — Drizzle ORM table definitions (users, menuItems, orders, reviews, gallery, settings)
- `lib/api-client-react/src/generated/` — Auto-generated React Query hooks and Zod schemas (do not edit)
- `artifacts/api-server/src/routes/` — Express route handlers (menu, orders, reviews, gallery, settings, users, admin)
- `artifacts/mithas/src/pages/` — React pages (home, menu, gallery, about, contact, dashboard, order, admin/*)
- `artifacts/mithas/src/components/layout/` — Navbar (layout.tsx) and admin sidebar (admin-layout.tsx)
- `artifacts/mithas/src/lib/cart-context.tsx` — Shopping cart state (CartProvider + useCart hook)
- `artifacts/mithas/public/images/` — Generated food photography images

## Architecture decisions

- Contract-first: OpenAPI spec defines all routes → Orval generates type-safe hooks → Express routes implement them
- Clerk auth via Replit proxy (`VITE_CLERK_PROXY_URL`) — the clerkProxyMiddleware forwards clerk.* requests from the frontend to Clerk's API
- Admin role stored in `usersTable.role` field (default "customer"); users created JIT on first `/api/users/me` call
- Default site settings created lazily on first `GET /api/settings` — no seed script needed
- Shopping cart is client-side only (React Context), persists in memory during session

## Product

- **Home page**: Hero with food photography, bestsellers carousel, featured items, customer reviews, gallery preview, shop stats, contact info, footer
- **Menu**: Browse all 12 sweets with category filters, search, add-to-cart, bestseller/featured badges
- **Gallery**: Masonry photo gallery with category filters and image lightbox
- **Order**: Cart review → customer details form → order confirmation modal
- **Dashboard**: Customer profile, order history, order status tracking
- **Admin panel**: Dashboard metrics, manage menu/orders/reviews/gallery/settings/users

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run `pnpm run typecheck:libs` before leaf artifact typechecks if DB schema changed
- The `/api/menu/categories` and `/api/menu/bestsellers` routes MUST be registered before `/:id` in menu.ts to avoid param capture
- `req.auth` from @clerk/express causes TypeScript errors — always use `getAuth(req)` instead
- Early `return res.status(...)` in async route handlers causes TS7030 — use `res.status(...); return;` pattern instead
- Wouter nested routing: use `nest` prop (not `nested`) on `<Route>` for nested switch blocks
- useGetMyProfile hook requires `queryKey` in options or TypeScript complains — always pass `queryKey: ["getMyProfile"]`
