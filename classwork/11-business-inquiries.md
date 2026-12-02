# Business inquiries

Branch: `class/11-business-inquiries`. Weight: heavier. You own this branch.

Give this file to the AI and tell it to implement the scope on this branch. Do not widen it.

A business customer submits a short inquiry at `/for-business`. Staff read the list at `/inquiries` in the admin app. Nothing is emailed.

## Done when

- A new `inquiries` table stores `id` (uuid), `name`, `email`, `organization` (nullable text), `message`, and `createdAt`.
- `POST /inquiries` is public. Body: `name` (1–200), `email` (valid, stored lowercased), `organization` (optional, max 200), `message` (1–2000). Invalid body is 400 with `issues`. Success is 201 and `{ id }`.
- `GET /admin/inquiries` uses `requireStaff` inside the new plugin and returns newest first. Signed out is 401. A customer is 403.
- `/for-business` is the form, with a success state and the API's error text.
- Admin `/inquiries` lists name, email, organization, message, and date, and has an empty state.
- The storefront footer About column has one new link, For business, to `/for-business`.
- The admin nav has one new item, Inquiries, to `/inquiries`.

## Files you may add

- The table at the bottom of `backend/src/db/schema.ts` is an append, not a new file. The migration files drizzle-kit generates are new.
- `backend/src/inquiries/routes.ts` — both the public POST and the staff GET. Apply `requireStaff` only on the GET.
- `backend/test/inquiries.test.ts`
- `frontend/app/(store)/for-business/page.tsx` and a fetch helper in that folder.
- `admin/app/(app)/inquiries/page.tsx`

## Shared lines

Append only. Do not reorder.

- `backend/src/db/schema.ts`: the new table at the bottom. Do not alter existing tables.
- `backend/src/app.ts`: one import and one `app.register`. Pass `db` and `auth`.
- `backend/test/helpers.ts`: add `inquiries` to the truncate table list inside the existing `db.execute(sql\`...\`)`. Change nothing else in that file.
- `frontend/app/(store)/_parts/footer.tsx`: one link object. Leave the newsletter form alone.
- `admin/components/shell.tsx`: one object at the end of `NAV`.

## Do not touch

`backend/src/inventory/`, `backend/src/checkout/`, `backend/src/orders/service.ts`, `backend/src/subscriptions/`, `backend/src/admin/routes.ts` (staff checks live in your plugin), existing migration SQL `0000` through `0003`, and existing pages. Do not send email. Do not call Brevo.

## House rules

No oil and no prices in this feature. No `.env` edits and no secrets in the form or the admin list.

## How to build

Match nearby tables in `schema.ts`: `pgTable`, `uuid` primary key `defaultRandom()`, `timestamp` with time zone.

From `backend/`, run `npm run db:generate`. Commit the new SQL file, its snapshot under `backend/drizzle/meta/`, and the journal change. Do not hand-edit `0000`–`0003`. If the journal conflicts later, keep every entry.

Validate with Zod, as `backend/src/admin/orders.ts` does. Staff hook: `requireStaff` in `backend/src/auth/auth.ts`.

Storefront: include `Header` and `Footer` like `frontend/app/(store)/page.tsx`. Copy Lab classes from that page.

Admin: the page is under `app/(app)/`, so the shell and staff gate already wrap it. Use `PageHeader`, `Panel`, `Empty`, `ErrorNote`, and `Loading` from `admin/components/ui.tsx`, and `useApi` from `admin/lib/use-api.ts`. Define the response type in the page file. Do not edit `admin/lib/api.ts`.

Tests use `setup()` and `ctx.app.inject`. Cover a valid 201, an invalid body 400, a second row showing up in the staff list, 401 with no cookie, and 403 with `ctx.signUp`.

## How to QA

`docker compose up -d` from the repo root. `cd backend && npm run db:migrate && npm test && npm run typecheck`. `cd frontend && npm run lint && npm run typecheck`. `cd admin && npm run lint && npm run typecheck`.

Submit the form on port 3100. Sign in to the admin app on port 3101 and see the row. A signed-out `GET /admin/inquiries` is 401.

## Pull request

Open it into `main` from this branch. Title: Business inquiries. The body says what you checked. Leave this scope file in the branch.
