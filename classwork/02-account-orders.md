# Account orders

Branch: `class/02-account-orders`. Weight: standard. You own this branch.

Give this file to the AI and tell it to implement the scope on this branch. Do not widen it.

A signed-in customer opens `/account` and sees only the orders stored with their user id. There is no reorder button and no path into checkout.

## Done when

- `GET /account/orders` uses `requireUser` from `backend/src/auth/auth.ts`.
- Signed out is 401. The list is orders whose `userId` is the session user, newest first.
- Each order includes `orderNumber`, `status`, `fulfillmentStatus`, `trackingNumber`, `createdAt`, `totalCents`, and items with `description`, `quantity`, and `unitPriceCents` only.
- An order that belongs to someone else is absent. A guest order with the same email and a null `userId` is absent.
- The JSON never includes millilitres, pool ids, Stripe ids, or `internalRef`.
- `/account` shows the list, an empty state, and a link to `/sign-in` when the API returns 401.
- The footer Client care column has one new link, Your orders, to `/account`.

## Files you may add

- `backend/src/account/orders.ts` — the route plugin.
- `backend/test/account-orders.test.ts`
- `frontend/app/(store)/account/page.tsx` and a fetch helper in that folder. Do not add `account/layout.tsx`.

## Shared lines

Append only. Do not reorder.

- `backend/src/app.ts`: one import and one `app.register` after the existing registers. Pass `db` and `auth`.
- `frontend/app/(store)/_parts/footer.tsx`: one link object in the Client care `links` array. Leave every other link and the newsletter form as they are.

## Do not touch

`backend/src/inventory/`, `backend/src/checkout/`, `backend/src/orders/service.ts`, `backend/src/subscriptions/`, `backend/src/db/schema.ts`, `backend/src/admin/`, existing tests, and existing storefront pages. Other class work may add `account/refills` and `account/scent`; do not create files for those routes.

## House rules

Money stays integer cents. Display dollars only in the page. Public JSON never includes `internalRef` or raw oil volumes. No `.env` edits, no new secrets, no email sending.

## How to build

Put `requireUser(auth)` on the plugin as a `preHandler`, the same way `backend/src/subscriptions/routes.ts` does. Read `req.account.id`.

In the test, `ctx.signUp("buyer@example.com")` from `backend/test/helpers.ts`, insert one order with that user's id and one order with a different user id, then `ctx.app.inject` with and without the cookie. Load a seeded variant and pool from `boutique-no-01` for the item row.

The storefront layout does not render a header. Include `Header` and `Footer` the way `frontend/app/(store)/page.tsx` does. Call the API with `credentials: "include"` and `process.env.NEXT_PUBLIC_API_URL` (default `http://localhost:4000`). Keep the fetch helper in the new folder. Copy Lab classes from `frontend/app/(store)/page.tsx`.

Sign-in already exists at `/sign-in`. Do not rebuild it.

## How to QA

`docker compose up -d` from the repo root. `cd backend && npm test && npm run typecheck`. `cd frontend && npm run lint && npm run typecheck`.

Sign in on port 3100, open `/account`, and confirm you see only your orders. Sign out and confirm the page sends you toward `/sign-in`. In the test output, the other user's order number never appears.

## Pull request

Open it into `main` from this branch. Title: Account orders. The body says what you checked. Leave this scope file in the branch.
