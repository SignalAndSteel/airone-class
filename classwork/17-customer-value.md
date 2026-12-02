# Customer value

Branch: `class/17-customer-value`. Weight: standard. You own this branch.

Give this file to the AI and tell it to implement the scope on this branch. Do not widen it.

Staff open `/customers/board` and see customers ranked by what they have spent. Someone with no order in the last 60 days is marked. A button downloads a CSV built in the browser.

## Done when

- The page loads `GET /admin/customers` through `useApi`.
- Rows sort by `spentCents` descending. Ties keep a stable order (email is fine).
- Each row shows `name`, `email`, `orderCount`, `spentCents` via `money`, `activeSubscriptions`, and `lastOrderAt`.
- A row whose `lastOrderAt` is null or older than 60 days is marked "Quiet". Everyone else is unmarked.
- "Download CSV" saves `email,name,orderCount,spentCents,lastOrderAt,activeSubscriptions,quiet` for the sorted rows. `spentCents` stays integer cents in the file. The download is a Blob in the browser. There is no new API route.
- An empty customer list uses `Empty`.
- The admin nav has one new item, Value, to `/customers/board`.

## Files you may add

- `admin/app/(app)/customers/board/page.tsx`

Do not add `customers/layout.tsx`. The existing customer pages stay as they are.

## Shared lines

Append only. `admin/components/shell.tsx`: one object at the end of `NAV`.

No backend files.

## Do not touch

`backend/**`, `admin/app/(app)/customers/page.tsx`, `admin/app/(app)/customers/[key]/page.tsx`, `admin/lib/api.ts`. Do not change how spend is calculated.

## House rules

`spentCents` is already net of refunds on this endpoint. Do not recompute it. Display with `money` from `admin/lib/format.ts`. The CSV keeps cents so a spreadsheet does not turn them into floats. No `.env` edits. The customer list is staff-only; do not add a public export.

## How to build

The list payload is `{ customers, total }` and the row type is `Customer` in `admin/lib/api.ts`. You may import that type.

Use `PageHeader`, `Panel`, `Empty`, `ErrorNote`, `Loading`. The `(app)` layout already requires staff.

60 days means `Date.now() - new Date(lastOrderAt).getTime() > 60 * 24 * 60 * 60 * 1000`.

Escape CSV cells that contain commas or quotes.

## How to QA

`cd admin && npm run lint && npm run typecheck`.

Sign in on http://localhost:3101/customers/board. The first row is a highest spender. A customer with an old or missing `lastOrderAt` shows Quiet. The downloaded file opens as CSV, amounts are cents, and the existing `/customers` page is unchanged.

There is no new backend test. Say that in the pull request.

## Pull request

Open it into `main` from this branch. Title: Customer value. The body says what you checked. Leave this scope file in the branch.
