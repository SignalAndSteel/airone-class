# Renewal calendar

Branch: `class/16-renewal-calendar`. Weight: standard. You own this branch.

Give this file to the AI and tell it to implement the scope on this branch. Do not widen it.

Staff open `/renewals` and see active refills due in the next 30 days, grouped by calendar week. The screen does not show oil volumes.

## Done when

- The page loads `GET /admin/subscriptions?status=active` through `useApi`.
- It keeps rows whose `nextShipmentAt` is between now and 30 days ahead, and whose `pausedAt` is null.
- Rows are grouped by the ISO week of `nextShipmentAt` (Monday–Sunday, labeled with the Monday date). Weeks sort oldest first. Inside a week, rows sort by `nextShipmentAt`.
- Each row shows `description`, `quantity`, `cadenceDays`, `customerEmail`, `customerName`, and the date. It does not show `mlPerShipment`, `heldMl`, or Stripe ids.
- A week with no rows is omitted. When nothing is due, use `Empty`.
- The admin nav has one new item, Renewals, to `/renewals`.

## Files you may add

- `admin/app/(app)/renewals/page.tsx`

## Shared lines

Append only. `admin/components/shell.tsx`: one object at the end of `NAV`.

No backend files. Do not add a calendar endpoint.

## Do not touch

`backend/**`, `admin/app/(app)/subscriptions/**`, `admin/lib/api.ts`. Do not call skip, pause, cancel, or the address route. Do not change a subscription from this page.

## House rules

`Subscription` in `admin/lib/api.ts` includes `mlPerShipment` and `heldMl`. Import the type if you want, and do not render those fields. Dates display in the staff member's locale. No `.env` edits.

## How to build

Use `PageHeader`, `Panel`, `Empty`, `ErrorNote`, and `Loading` from `admin/components/ui.tsx`, and `date` from `admin/lib/format.ts` if it fits. The `(app)` layout already requires staff.

Week grouping happens in the browser. "Next 30 days" is 30 × 24 hours from the time the page rendered the data.

## How to QA

`cd admin && npm run lint && npm run typecheck`.

Sign in on http://localhost:3101/renewals. With no active refills due, the empty state shows. If the dev database has subscriptions, only unpaused ones inside 30 days appear, under week headings, with no millilitre text. The subscription detail pages still work.

There is no new backend test. Say that in the pull request.

## Pull request

Open it into `main` from this branch. Title: Renewal calendar. The body says what you checked. Leave this scope file in the branch.
