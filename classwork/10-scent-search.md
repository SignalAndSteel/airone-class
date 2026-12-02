# Scent search

Branch: `class/10-scent-search`. Weight: standard. You own this branch.

Give this file to the AI and tell it to implement the scope on this branch. Do not widen it.

`/search` loads `GET /catalog` once and filters it in the browser. The existing `/fragrances` search stays as it is.

## Done when

- The page reads `q` from the query string and shows a text field that updates `q` (a shareable URL).
- It matches, case-insensitively, against `label`, `mood`, and every string in `notes.top`, `notes.middle`, and `notes.base`.
- Results show `label`, `mood`, and a link to `/fragrances/<slug>`.
- An empty `q` shows every fragrance. A `q` that matches nothing says so.
- A failed catalog request shows an error state and no invented scents.
- The page does not show millilitres, `sellable`, or `internalRef`.
- The footer About column has one new link, Search, to `/search`.

## Files you may add

- `frontend/app/(store)/search/page.tsx` and a fetch helper beside it.

## Shared lines

Append only. `frontend/app/(store)/_parts/footer.tsx`: one link object in the About Aironé `links` array. Leave every other link and the newsletter form as they are.

No backend files.

## Do not touch

`frontend/app/(store)/fragrances/**`, `frontend/app/(store)/_parts/links.ts` (`matchesQuery` is for the static catalog; do not import it and do not change it), `catalog.ts`, the bag, the header, and `backend/**`.

## House rules

Filter in the browser after one GET. Do not add a search endpoint. Display nothing about oil volume. No `.env` edits.

## How to build

The existing fragrances page wraps `useSearchParams` in `<Suspense>`. Do the same if you read `q` that way. Include `Header` and `Footer` the way `frontend/app/(store)/page.tsx` does. Copy Lab classes from that page.

Catalog shape: `backend/src/catalog/routes.ts`, `collections[].fragrances[]`.

## How to QA

`cd frontend && npm run lint && npm run typecheck`.

With the API on port 4000, open `/search`. An empty query lists the fragrances. `?q=bergamot` keeps Boutique No. 01 and hides scents whose label, mood, and notes lack that word. `?q=zzzz` shows the empty state. `/fragrances` still behaves as before.

There is no new backend test. Say that in the pull request.

## Pull request

Open it into `main` from this branch. Title: Scent search. The body says what you checked. Leave this scope file in the branch.
