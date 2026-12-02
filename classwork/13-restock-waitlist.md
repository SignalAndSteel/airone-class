# Restock waitlist

Branch: `class/13-restock-waitlist`. Weight: heavier. You own this branch.

Give this file to the AI and tell it to implement the scope on this branch. Do not widen it.

Someone asks to hear when a fragrance is back, from `/waitlist`. Staff see the requests at `/waitlist` in the admin app. This branch does not email anyone and does not edit the product page.

## Done when

- A new `restock_requests` table stores `id` (uuid), `email`, `slug`, and `createdAt`, with a unique pair of `email` and `slug`.
- `POST /waitlist` is public. Body: `{ email, slug }`. Invalid email or empty slug is 400.
- The slug must match an existing row in `fragrances`. An unknown slug is 404 `{ "error": "Fragrance not found" }`.
- A new email and slug is 201 `{ "ok": true, "id" }`. The same pair again is 200 `{ "ok": true }` and does not insert a second row.
- Store the email lowercased. Do not return oil volumes or `internalRef`.
- `GET /admin/waitlist` uses `requireStaff` and lists email, slug, and `createdAt`, newest first. 401 signed out, 403 for a customer.
- `/waitlist` is a form. It accepts `?slug=boutique-no-01` as the initial slug. It shows success, a not-found slug, and a validation error.
- The footer Client care column has one new link, Restock, to `/waitlist`.
- The admin nav has one new item, Waitlist, to `/waitlist`.

## Files you may add

- Append the table at the bottom of `backend/src/db/schema.ts`.
- `backend/src/waitlist/routes.ts`
- `backend/test/waitlist.test.ts`
- `frontend/app/(store)/waitlist/page.tsx` and a fetch helper in that folder.
- `admin/app/(app)/waitlist/page.tsx`

## Shared lines

Append only. Do not reorder.

- `backend/src/db/schema.ts`: the new table and a unique index on `(email, slug)`.
- `backend/src/app.ts`: one import and one `app.register`.
- `backend/test/helpers.ts`: add `restock_requests` to the truncate list. Change nothing else.
- `frontend/app/(store)/_parts/footer.tsx`: one link object. Leave the newsletter form alone.
- `admin/components/shell.tsx`: one object at the end of `NAV`.

## Do not touch

The fragrance page `frontend/app/(store)/fragrances/[slug]/`, `catalog.ts`, `backend/src/catalog/routes.ts`, `backend/src/inventory/`, checkout, the order service, the subscription service, `backend/src/admin/routes.ts`, and migration SQL `0000` through `0003`. Do not send mail when stock changes. Do not write the oil ledger.

## House rules

Checking that a slug exists is a read of `fragrances`. Do not read `oil_pools` and do not tell the customer whether the scent is in stock. No `.env` edits.

## How to build

Match the table style in `schema.ts`. From `backend/`, `npm run db:generate`. Commit the new SQL, snapshot, and journal entry.

Look up the slug with Drizzle on `fragrances.slug`. The unique index handles the duplicate. Tests: `boutique-no-01` inserts, the same pair does not double, `not-a-scent` is 404, staff list sees the row, customer cookie is 403.

Storefront: `Header` and `Footer` like the home page, Lab classes from `frontend/app/(store)/page.tsx`.

Admin: `PageHeader`, `Panel`, `Empty`, `ErrorNote`, `Loading`, and `useApi`. Response type lives in the page. Do not edit `admin/lib/api.ts`.

## How to QA

`docker compose up -d`. `cd backend && npm run db:migrate && npm test && npm run typecheck`. Lint and typecheck `frontend/` and `admin/`.

On port 3100, submit `boutique-no-01` and a real-looking email, then submit it again. Submit a fake slug and see not-found. On port 3101 the waitlist shows one row. The fragrance product page is unchanged.

## Pull request

Open it into `main` from this branch. Title: Restock waitlist. The body says what you checked. Leave this scope file in the branch.
