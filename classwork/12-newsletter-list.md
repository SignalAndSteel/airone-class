# Newsletter list

Branch: `class/12-newsletter-list`. Weight: heavier. You own this branch.

Give this file to the AI and tell it to implement the scope on this branch. Do not widen it.

`/list` takes an email address and stores it. Staff see the count and the addresses at `/newsletter` in the admin app. The existing footer form stays a draft and is not wired up. Nothing is emailed.

## Done when

- A new `list_signups` table stores `id` (uuid), `email` (text, unique), and `createdAt`.
- `POST /newsletter` is public. Body: `{ email }`. Invalid email is 400 with `issues`. The address is stored lowercased and trimmed.
- A second submit of the same address returns 200 and does not insert a second row. The response is `{ ok: true }` either way, with no "already on the list" distinction.
- `GET /admin/newsletter` uses `requireStaff` in the new plugin and returns `{ count, signups }` newest first, each signup `email` and `createdAt`. Signed out is 401. A customer is 403.
- `/list` is a form with a success state. It does not say whether the address was new.
- Admin `/newsletter` shows the count and the addresses, plus an empty state.
- The footer Follow column has one new link, The list, to `/list`. The "Join the list" form in the footer is unchanged.
- The admin nav has one new item, The list, to `/newsletter`.

## Files you may add

- Append the table at the bottom of `backend/src/db/schema.ts`.
- `backend/src/newsletter/routes.ts`
- `backend/test/newsletter.test.ts`
- `frontend/app/(store)/list/page.tsx` and a fetch helper in that folder.
- `admin/app/(app)/newsletter/page.tsx`

## Shared lines

Append only. Do not reorder.

- `backend/src/db/schema.ts`: the new table. A unique index on `email`.
- `backend/src/app.ts`: one import and one `app.register`.
- `backend/test/helpers.ts`: add `list_signups` to the truncate list. Change nothing else.
- `frontend/app/(store)/_parts/footer.tsx`: one link object in the Follow `links` array. Do not edit the form, its toast, or other links.
- `admin/components/shell.tsx`: one object at the end of `NAV`.

## Do not touch

`backend/src/inventory/`, `backend/src/checkout/`, `backend/src/orders/service.ts`, `backend/src/subscriptions/`, `backend/src/admin/routes.ts`, migration SQL `0000` through `0003`, and existing pages. Do not send email or call Brevo. Do not connect the footer form.

## House rules

No oil and no payment data. No `.env` edits. Do not log the full address list on the server.

## How to build

Match the table style in `schema.ts`. From `backend/`, `npm run db:generate`. Commit the new SQL, snapshot, and journal entry. Do not edit `0000`–`0003`.

On a unique violation, catch it and return the same 200. Do not rely on a select-then-insert alone; two parallel posts of a new address must still leave one row. A database unique index is the guard. The test should post the same email twice and assert one row, and post two different emails and assert count 2.

Storefront: `Header` and `Footer` like `frontend/app/(store)/page.tsx`, Lab classes from that page.

Admin: `PageHeader`, `Panel`, `Empty`, `ErrorNote`, `Loading` from `admin/components/ui.tsx`, `useApi` from `admin/lib/use-api.ts`. Put the response type in the page. Do not edit `admin/lib/api.ts`.

## How to QA

`docker compose up -d`. `cd backend && npm run db:migrate && npm test && npm run typecheck`. Lint and typecheck `frontend/` and `admin/`.

Submit an email on http://localhost:3100/list twice. The admin page on port 3101 shows one row and a count of 1. The footer form still shows the draft toast and does not call the API.

## Pull request

Open it into `main` from this branch. Title: Newsletter list. The body says what you checked. Leave this scope file in the branch.
