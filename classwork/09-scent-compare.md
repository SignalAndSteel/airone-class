# Scent compare

Branch: `class/09-scent-compare`. Weight: standard. You own this branch.

Give this file to the AI and tell it to implement the scope on this branch. Do not widen it.

`/compare` loads two fragrances from `GET /fragrances/:slug` and shows their notes side by side. A missing slug is a visible state, not a thrown error.

## Done when

- The page has two fields. Submitting them requests each slug from the API.
- A found scent shows `label`, `mood`, and top, middle, and base notes.
- A 404 on either side shows that scent was not found and still shows the other side if it resolved.
- Empty fields do not call the API.
- The page does not show prices' oil math, `sellable`, millilitres, or `internalRef`.
- The footer About column has one new link, Compare, to `/compare`.

## Files you may add

- `frontend/app/(store)/compare/page.tsx` and a fetch helper beside it.

## Shared lines

Append only. `frontend/app/(store)/_parts/footer.tsx`: one link object in the About Aironé `links` array. Leave every other link and the newsletter form as they are.

No backend files.

## Do not touch

The fragrance product page, `catalog.ts`, the bag, the header, the home page, and `backend/**`.

## House rules

Public fragrance JSON is documented by `present` in `backend/src/catalog/routes.ts`. Display only the fields listed above. No `.env` edits.

## How to build

`"use client"`. Include `Header` and `Footer` the way `frontend/app/(store)/page.tsx` does. Copy Lab classes from that page. Base URL: `process.env.NEXT_PUBLIC_API_URL` or `http://localhost:4000`.

Use two real slugs as placeholders in the inputs, `boutique-no-01` and `essentials-no-01`, without pre-fetching them on first paint.

## How to QA

`cd frontend && npm run lint && npm run typecheck`.

With the API running, open `/compare`, submit `boutique-no-01` and `essentials-no-01`, and confirm both note pyramids. Submit `boutique-no-01` and `not-a-scent` and confirm one side is found and the other says it is missing. Confirm the screen has no millilitre figure.

There is no new backend test. Say that in the pull request.

## Pull request

Open it into `main` from this branch. Title: Scent compare. The body says what you checked. Leave this scope file in the branch.
