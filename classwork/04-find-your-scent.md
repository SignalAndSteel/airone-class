# Find your scent

Branch: `class/04-find-your-scent`. Weight: standard. You own this branch.

Give this file to the AI and tell it to implement the scope on this branch. Do not widen it.

`/find-your-scent` asks the three questions already defined in the catalog module and shows the scent, the bottle size, and the matching diffuser systems.

## Done when

- The page walks `QUIZ` one question at a time. Each option shows `label` and `sub`.
- The result uses `quizResult` on the chosen options. It shows the scent name (`scentName`), the size (`8oz` or `16oz`), and each matching system name.
- The scent links to `/fragrances/<slug>` using `scentId`. Each system links to `/#system` on the home page.
- The customer can start over. An unfinished quiz does not show a result.
- The footer About column has one new link, Find your scent, to `/find-your-scent`.

## Files you may add

- `frontend/app/(store)/find-your-scent/page.tsx` and any components beside it.

## Shared lines

Append only. `frontend/app/(store)/_parts/footer.tsx`: one link object in the About Aironé `links` array. Leave every other link and the newsletter form as they are.

No backend files.

## Do not touch

`frontend/app/(store)/_parts/catalog.ts` (import `QUIZ`, `quizResult`, `scentId`, and `scentName` from it), `shop.tsx`, `bag.tsx`, `header.tsx`, the home page, and the fragrance pages. Do not write the result into the bag, call checkout, or add a sample-set button that depends on another branch. Do not link systems to `/diffusers/...`; that route is a different branch.

## House rules

No new API, no inventory, no prices computed in this page beyond the size the quiz already returns. No `.env` edits.

## How to build

`"use client"` because the steps are state. Include `Header` and `Footer` the way `frontend/app/(store)/page.tsx` does. Copy Lab classes from that page (`lab-title`, `lab-type`, `lab-btn`, `lab-gutter`).

`quizResult` expects the selected `QuizOption` objects, in order, one per question.

## How to QA

`cd frontend && npm run lint && npm run typecheck`.

On http://localhost:3100/find-your-scent, answer all three questions and confirm a scent name, a size, and at least one system. Follow the scent link to an existing fragrance URL. Start over and confirm the result is gone. The bag is unchanged.

There is no new backend test. Say that in the pull request.

## Pull request

Open it into `main` from this branch. Title: Find your scent. The body says what you checked. Leave this scope file in the branch.
