---
name: NEXIV Stack & Conventions
description: Core stack, workflow commands, and critical wouter/Clerk patterns
---
- artifacts/nexiv: React+Vite+wouter+Tailwind v4+@clerk/react (port from PORT env)
- artifacts/api-server: Express+Drizzle+@clerk/express, builds to dist/ before start
- lib/db: Drizzle schema, push with `cd lib/db && pnpm run push`
- lib/api-spec: openapi.yaml → codegen with `cd lib/api-spec && pnpm run codegen`
- wouter: NO useLink hook — always use `<Link to="...">` component
- @clerk/express requireAuth(): DEPRECATION WARNING logged but works fine at runtime
- clerkMiddleware uses callback form in app.ts
- Schema export order in index.ts matters: clients → owners → properties → deals → swaps → opportunities
- `typecheck:libs` (used in codegen) only checks libs; api-server routes have pre-existing TS errors

**Why:** Migrated from Lovable.dev/Supabase — many conventions carried over; wouter is not react-router.
