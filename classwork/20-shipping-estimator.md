# Shipping estimator

Branch: `class/20-shipping-estimator`. Weight: standard. You own this branch.

Give this file to the AI and tell it to implement the scope on this branch. Do not widen it.

A pure function quotes shipping from a subtotal in cents and a ZIP code. `/shipping` explains the quote. Checkout still charges the bottle price only. The bag's own `bagTotals` is unchanged.

## Done when

- `estimateShipping(subtotalCents, zip)` lives in `backend/src/shipping/estimate.ts` and does not import checkout, inventory, or the database.
- Subtotal at or above 15000 cents returns `{ cents: 0, reason: "free_over_150" }`.
- A subtotal below 15000 whose ZIP is in the Bell County list below returns `{ cents: 0, reason: "bell_county" }`.
- Any other valid ZIP returns `{ cents: 1000, reason: "flat" }`.
- A ZIP that is not five digits throws, or returns a result the route turns into 400. The function does not guess a charge.
- `GET /shipping/estimate?subtotalCents=&zip=` returns that JSON, or 400 when the subtotal is missing, negative, or not an integer, or the ZIP is invalid.
- `/shipping` lets someone enter a subtotal in dollars and a ZIP, calls the route, and states the reason in a sentence. Display the charge with `formatCents`.
- The footer Client care column has one new link, Shipping estimate, to `/shipping`.
- No file under `backend/src/checkout/` changes. `bagTotals` in `frontend/app/(store)/_parts/catalog.ts` is unchanged.

## Bell County ZIPs

Use this list in the module, as a `Set`. A comment above it says it is the class list for Bell County, Texas, not a live postal lookup.

`76501`, `76502`, `76504`, `76508`, `76513`, `76534`, `76540`, `76541`, `76542`, `76543`, `76544`, `76547`, `76548`, `76549`, `76554`, `76559`, `76569`, `76571`, `76579`.

`76513` is the Bell County example in the tests. `78701` is the outside example (Austin).

## Files you may add

- `backend/src/shipping/estimate.ts`
- `backend/src/shipping/routes.ts`
- `backend/test/shipping-estimate.test.ts`
- `frontend/app/(store)/shipping/page.tsx` and a fetch helper in that folder.

## Shared lines

Append only. Do not reorder.

- `backend/src/app.ts`: one import and one `app.register` of the route plugin. It needs no `db` and no `auth`.
- `frontend/app/(store)/_parts/footer.tsx`: one link object in Client care. Leave the newsletter form alone.

No schema change. No admin page.

## Do not touch

`backend/src/checkout/`, `backend/src/inventory/`, `backend/src/orders/`, `backend/src/subscriptions/`, `frontend/app/(store)/_parts/catalog.ts`, `bag.tsx`, and the home page. Do not read `FLAT_SHIPPING_CENTS` from the catalog into the backend. The numbers 1000 and 15000 live in the new module.

## House rules

The subtotal and the result are integer cents. The page may convert a dollar field to cents for the request (`Math.round` is the wrong tool; parse dollars and cents as digits, the way `toCents` does in `admin/lib/format.ts`, and copy that idea into the page rather than importing the admin app). No `.env` edits. No tax calculation.

## How to build

Tests call `estimateShipping` directly and also `ctx.app.inject` on the route via `setup()`:

- `15000` and `78701` → 0, `free_over_150`
- `14999` and `76513` → 0, `bell_county`
- `14999` and `78701` → 1000, `flat`
- `14999` and `abc` → 400 from the route

The free-over-150 result wins even for a Bell County ZIP. Test `20000` and `76513` → `free_over_150`.

Storefront: `Header` and `Footer` like `frontend/app/(store)/page.tsx`. Lab classes from that page. Three sentences, one per reason: free because the order is $150 or more, free because the ZIP is in Bell County, or $10.

## How to QA

`docker compose up -d`. `cd backend && npm test && npm run typecheck`. `cd frontend && npm run lint && npm run typecheck`.

On http://localhost:3100/shipping, try $150 to any ZIP, $79 with `76513`, and $79 with `78701`. Then start a checkout only far enough to see that the API charge is still the bottle price. Do not change checkout to make that true.

## Pull request

Open it into `main` from this branch. Title: Shipping estimator. The body says what you checked. Leave this scope file in the branch.
