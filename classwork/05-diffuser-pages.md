# Diffuser pages

Branch: `class/05-diffuser-pages`. Weight: lighter. You own this branch.

Give this file to the AI and tell it to implement the scope on this branch. Do not widen it.

`/diffusers` lists the four systems. `/diffusers/essential`, `/diffusers/studio`, `/diffusers/home`, and `/diffusers/estate` each describe one system.

## Done when

- The index lists every entry of `SYSTEMS` from `frontend/app/(store)/_parts/catalog.ts`: name, type, coverage, and price via `formatCents`.
- The detail page shows name, type, description, coverage, tank size, the refill it takes (`8oz` or `16oz`), the price, and `PRE_ORDER_NOTE` when `preOrder` is true.
- An unknown id renders the storefront not-found state (`notFound()` from `next/navigation`).
- Nothing on the page adds a line to the bag or applies a pairing discount.
- The footer About column has one new link, Diffusers, to `/diffusers`.

## Files you may add

- `frontend/app/(store)/diffusers/page.tsx`
- `frontend/app/(store)/diffusers/[id]/page.tsx`

## Shared lines

Append only. `frontend/app/(store)/_parts/footer.tsx`: one link object in the About Aironé `links` array. Leave every other link and the newsletter form as they are.

No backend files.

## Do not touch

`catalog.ts` (import `SYSTEMS`, `formatCents`, and `PRE_ORDER_NOTE`), `shop.tsx`, `bag.tsx`, `header.tsx`, the home page, and checkout. Do not invent a fifth system. Do not change prices.

## House rules

The tank figure is already on `DraftSystem.tankMl`. Showing that tank size on the system page is the product description, not an oil-pool volume. Do not read the API inventory. No `.env` edits.

## How to build

Include `Header` and `Footer` the way `frontend/app/(store)/page.tsx` does. Use each system's `image` with `next/image` if you show the photo. Copy Lab classes and the grid from the home page's system section.

The ids in `SYSTEMS` are `essential`, `studio`, `home`, and `estate`.

## How to QA

`cd frontend && npm run lint && npm run typecheck`.

On port 3100, open `/diffusers`, open each of the four detail URLs, and open `/diffusers/nope` (not found). Confirm Essential and Home show the pre-order note, Essential and Studio say 8oz, and Home and Estate say 16oz. The bag does not gain a line.

There is no new backend test. Say that in the pull request.

## Pull request

Open it into `main` from this branch. Title: Diffuser pages. The body says what you checked. Leave this scope file in the branch.
