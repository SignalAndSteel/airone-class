# House activity

Branch: `class/19-house-activity`. Weight: standard. You own this branch.

Give this file to the AI and tell it to implement the scope on this branch. Do not widen it.

Staff open `/activity` and see the latest order timeline: notes, fulfillment, refunds, and payments that are already written to `order_events`. This branch only reads that table.

## Done when

- `GET /admin/activity` uses `requireStaff` inside the new plugin.
- It returns the latest 100 `order_events`, newest first. Each item has `id`, `type`, `message`, `createdAt`, `orderId`, and `orderNumber`.
- Signed out is 401. A customer is 403.
- The route does not insert, update, or delete events.
- Admin `/activity` lists type, message, order number, and time, with an empty state.
- The admin nav has one new item, Activity, to `/activity`.

## Files you may add

- `backend/src/admin/activity.ts` — the route plugin. Reading `order_events` and joining `orders` for `orderNumber` is the whole query.
- `backend/test/activity.test.ts`
- `admin/app/(app)/activity/page.tsx`

## Shared lines

Append only. Do not reorder.

- `backend/src/app.ts`: one import and one `app.register`. Pass `db` and `auth`. Do not register it from `backend/src/admin/routes.ts`.
- `admin/components/shell.tsx`: one object at the end of `NAV`.

No schema change.

## Do not touch

`backend/src/orders/service.ts`, `backend/src/inventory/`, `backend/src/checkout/`, `backend/src/subscriptions/`, `backend/src/admin/orders.ts`, `backend/src/admin/routes.ts`, and the existing order pages. Calling the existing `POST /admin/orders/:id/notes` from a test is allowed. Editing that route is not.

## House rules

Do not return oil movements. The activity feed is `order_events` only. Do not include `internalRef`. No `.env` edits.

## How to build

`requireStaff` is in `backend/src/auth/auth.ts`. Put it on the plugin as a `preHandler`.

Join `orders` so each event has `orderNumber`. If an event's order were missing, skip it; with the current foreign key that should not happen.

Tests, using `setup()` from `backend/test/helpers.ts`:

- Insert a paid order with `ctx.db` (variant and pool from seeded `boutique-no-01`).
- Sign in as `OWNER` from the helpers and `POST /admin/orders/:id/notes` with `{ message: "Packed beside the studio unit" }`.
- `GET /admin/activity` with the owner cookie contains that message and the order number.
- No cookie is 401.
- `ctx.signUp("shopper@example.com")` then GET is 403.

Admin page: `PageHeader`, `Panel`, `Empty`, `ErrorNote`, `Loading`, `useApi`. Response type in the page file. Do not edit `admin/lib/api.ts`. Link the order number to `/orders/<orderId>` if you want; that page already exists.

## How to QA

`docker compose up -d`. `cd backend && npm test && npm run typecheck`. `cd admin && npm run lint && npm run typecheck`.

Sign in on http://localhost:3101/activity. A note you add from an existing order page shows up after refresh. A customer session cannot load the JSON.

## Pull request

Open it into `main` from this branch. Title: House activity. The body says what you checked. Leave this scope file in the branch.
