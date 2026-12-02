# Saved scent profile

Branch: `class/14-saved-scent-profile`. Weight: heavier. You own this branch.

Give this file to the AI and tell it to implement the scope on this branch. Do not widen it.

A signed-in customer saves one scent profile at `/account/scent`: a fragrance slug, a bottle size, and a short note about the room. Saving again replaces that row. This page is its own form. It does not use the quiz branch.

## Done when

- A new `scent_profiles` table stores `id` (uuid), `userId` (unique, references `user.id`), `slug`, `size` (`8oz` or `16oz`), `note` (text, max 500), and `updatedAt`.
- `GET /account/scent-profile` and `PUT /account/scent-profile` use `requireUser`.
- Signed out is 401. The GET returns `{ profile: null }` when the user has none, or the profile without another user's row.
- PUT body: `{ slug, size, note }`. Unknown slug is 404. `size` outside `8oz` and `16oz` is 400. Success upserts the one row for `req.account.id` and returns the profile.
- The JSON never includes millilitres or `internalRef`.
- `/account/scent` shows the current profile or an empty form, and a link to `/sign-in` on 401.
- The footer Client care column has one new link, Your scent, to `/account/scent`.

## Files you may add

- Append the table at the bottom of `backend/src/db/schema.ts`.
- `backend/src/account/scent-profile.ts`
- `backend/test/scent-profile.test.ts`
- `frontend/app/(store)/account/scent/page.tsx` and a fetch helper in that folder.

Do not add `account/layout.tsx` or `account/page.tsx`.

## Shared lines

Append only. Do not reorder.

- `backend/src/db/schema.ts`: the new table. Unique on `userId`.
- `backend/src/app.ts`: one import and one `app.register`. Pass `db` and `auth`.
- `backend/test/helpers.ts`: add `scent_profiles` to the truncate list. Change nothing else.
- `frontend/app/(store)/_parts/footer.tsx`: one link object in Client care. Leave the newsletter form alone.

No admin nav item.

## Do not touch

`backend/src/subscriptions/`, `backend/src/inventory/`, checkout, `frontend/app/(store)/_parts/catalog.ts`, the quiz page (it may not exist on this branch), the bag, and migration SQL `0000` through `0003`. Do not read or write oil pools.

## House rules

Confirm the slug with a read of `fragrances`. Money is not part of this feature. No `.env` edits and no email.

## How to build

`userId` references `user.id` with `onDelete: "cascade"`. Match the column style in `schema.ts`. From `backend/`, `npm run db:generate`.

`requireUser` is in `backend/src/auth/auth.ts`. Use `req.account.id`. Upsert on `userId` so two saves leave one row.

Tests: sign up two customers, save a profile for each, GET as the first and confirm the second slug is absent, PUT a bad slug and get 404, GET signed out and get 401.

Storefront: `Header` and `Footer` like `frontend/app/(store)/page.tsx`. `credentials: "include"`. Lab classes from the home page. The size control is the two strings `8oz` and `16oz`, not a price.

## How to QA

`docker compose up -d`. `cd backend && npm run db:migrate && npm test && npm run typecheck`. `cd frontend && npm run lint && npm run typecheck`.

Sign in on port 3100, open `/account/scent`, save Boutique No. 01 at 8oz with a room note, reload, and see it. Save again with a different size and confirm there is still one profile. Sign out and confirm the page points at `/sign-in`.

## Pull request

Open it into `main` from this branch. Title: Saved scent profile. The body says what you checked. Leave this scope file in the branch.
