# Sample set

Branch: `class/06-sample-set`. Weight: lighter. You own this branch.

Give this file to the AI and tell it to implement the scope on this branch. Do not widen it.

`/samples` presents a discovery set: a short list of the numbered scents a new customer could try. It is a merchandising page. There is no SKU, no price to pay, and no stock movement.

## Done when

- The page shows six scents chosen from `ALL_SCENTS`: Boutique No. 01, 02, and 03, and Essentials No. 01, 02, and 03. Use `scentName` and `scentId`.
- Each scent shows its tagline and links to `/fragrances/<slug>`.
- A plain sentence says a credit toward a full-size bottle is not available yet.
- There is no add-to-bag control, no checkout call, and no new product in the API.
- The footer About column has one new link, Sample set, to `/samples`.

## Files you may add

- `frontend/app/(store)/samples/page.tsx`

## Shared lines

Append only. `frontend/app/(store)/_parts/footer.tsx`: one link object in the About Aironé `links` array. Leave every other link and the newsletter form as they are.

No backend files. No schema change.

## Do not touch

`catalog.ts` (import from it), `shop.tsx`, `bag.tsx`, `header.tsx`, the home page, `backend/**`. Do not add a sample variant, a Stripe price, or a quiz dependency.

## House rules

No inventory writes. No new money amounts. No `.env` edits.

## How to build

Include `Header` and `Footer` the way `frontend/app/(store)/page.tsx` does. Copy the hairline grid and Lab classes from that page. Find each scent with `ALL_SCENTS` and `scentId`, and skip the page's list entry if a slug is missing rather than inventing copy.

## How to QA

`cd frontend && npm run lint && npm run typecheck`.

Open http://localhost:3100/samples. Count six scents, follow one link to a real fragrance page, and confirm the credit sentence is visible. The bag is unchanged and the API catalog is unchanged.

There is no new backend test. Say that in the pull request.

## Pull request

Open it into `main` from this branch. Title: Sample set. The body says what you checked. Leave this scope file in the branch.
