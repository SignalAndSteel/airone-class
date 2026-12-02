# Live catalog

Branch: `class/08-live-catalog`. Weight: standard. You own this branch.

Give this file to the AI and tell it to implement the scope on this branch. Do not widen it.

`/live` loads `GET /catalog` and shows what the API is actually selling. The existing `/fragrances` page stays on the static catalog.

## Done when

- The page requests `${NEXT_PUBLIC_API_URL}/catalog` (default `http://localhost:4000`) and renders each collection name and each fragrance.
- For each fragrance it shows `label`, `mood`, the three note lists, each variant's `size` and `priceCents`, and either "In stock" or "Sold out" from `inStock`.
- While the request is in flight, the page says it is loading. If the request fails, it says the catalog is unavailable and does not invent products.
- It does not render `sellable`, any field ending in `Ml`, `internalRef`, or pool ids.
- The footer About column has one new link, Live catalog, to `/live`.

## Files you may add

- `frontend/app/(store)/live/page.tsx` and a fetch helper beside it.

## Shared lines

Append only. `frontend/app/(store)/_parts/footer.tsx`: one link object in the About Aironé `links` array. Leave every other link and the newsletter form as they are.

No backend files. The route already exists.

## Do not touch

`frontend/app/(store)/fragrances/**`, `catalog.ts`, `shop.tsx`, `bag.tsx`, `header.tsx`, the home page, and `backend/**`.

## House rules

Display money with `formatCents` from the catalog module. Do not do arithmetic on dollar amounts. The public catalog already hides oil volumes; the page must not print a field the API uses for volume. No `.env` edits.

## How to build

`"use client"` is appropriate for the loading and error states. Include `Header` and `Footer` the way `frontend/app/(store)/page.tsx` does. Copy the grid and Lab classes from that page.

The payload shape is the `present` function in `backend/src/catalog/routes.ts`: `collections[].fragrances[]`, each with `variants[]`.

## How to QA

`cd frontend && npm run lint && npm run typecheck`.

With the API on port 4000, open http://localhost:3100/live. Confirm Boutique and Essentials, prices $79 and $120, and an in-stock or sold-out line per size. Stop the API and reload: the error state appears, not a made-up list. View source or the DOM and confirm there is no millilitre figure.

There is no new backend test. Say that in the pull request.

## Pull request

Open it into `main` from this branch. Title: Live catalog. The body says what you checked. Leave this scope file in the branch.
