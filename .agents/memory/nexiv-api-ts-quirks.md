---
name: NEXIV API TypeScript Quirks
description: Pre-existing TS errors in api-server routes that are safe to ignore
---
Two pre-existing TypeScript errors in ALL api-server routes (clients, deals, owners, opportunities, swaps, properties):

1. `req.auth` does not exist — @clerk/express type augmentation not picked up
   - Runtime: works fine, requireAuth() augments req at runtime
   - Fix if needed: add `import '@clerk/express'` type augmentation or use `(req as any).auth`

2. `eq(table.id, id)` overload mismatch — Drizzle UUID column eq() type issue with string from req.params
   - Error: "Argument of type 'string | string[]' is not assignable"
   - Runtime: works fine, Drizzle handles string UUIDs correctly
   - These errors were pre-existing before FK work

**Why:** @clerk/express v5 changed type augmentation; not blocking runtime so left as-is.
**How to apply:** Don't waste time fixing these; they're cosmetic TS errors only.
