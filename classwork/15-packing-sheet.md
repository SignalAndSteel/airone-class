# Packing sheet

Branch: `class/15-packing-sheet`. Weight: standard. You own this branch.

Give this file to the AI and tell it to implement the scope on this branch. Do not widen it.

Staff open `/packing` in the admin app and get a print view of paid orders that are not yet shipped. They type the tracking number somewhere else; this page does not buy a label.

## Done when

- The page loads `GET /admin/orders?fulfillment=open` through `useApi`.
- Each order shows `orderNumber`, `customerName`, `deliveryMethod`, the shipping address lines, and each item's `description` and `quantity`.
- It does not show `mlConsumed`, `poolId`, `restockedQuantity`, Stripe ids, or any millilitre field.
- A "Print" control calls `window.print()`. A short print stylesheet hides the admin sidebar and the print button so the sheet is the orders.
- An empty queue uses `Empty`.
- The admin nav has one new item, Packing, to `/packing`.

## Files you may add

- `admin/app/(app)/packing/page.tsx`
- A small print CSS module beside it, or a `<style>` scoped to the page.

## Shared lines

Append only. `admin/components/shell.tsx`: one object at the end of `NAV`. Do not reorder the existing items.

No backend files and no schema change.

## Do not touch

`backend/**`, `admin/app/(app)/orders/**`, `admin/lib/api.ts`, `admin/lib/use-api.ts`. Do not call the fulfillment, refund, or notes routes. Do not integrate UPS.

## House rules

This is a staff page, and it still does not print oil volumes. Item descriptions are the snapshot strings already on the order. Money fields may be omitted; if you show a total, use `money` from `admin/lib/format.ts`. No `.env` edits.

## How to build

The route already exists. `fulfillment=open` means paid and not yet shipped, oldest first. The order type is `Order` in `admin/lib/api.ts`. You may import that type. Do not add fields to it.

Use `PageHeader`, `Panel`, `Empty`, `ErrorNote`, and `Loading` from `admin/components/ui.tsx`. The `(app)` layout already requires staff and renders `Shell`.

`Order.shippingAddress` is `{ line1, line2, city, state, postal_code, country }`. Skip null lines.

Print CSS: `@media print` hides `.side` (the sidebar class in `admin/components/shell.tsx`) and the button.

## How to QA

`cd admin && npm run lint && npm run typecheck`.

Sign in on http://localhost:3101/packing with the API running. The queue matches the Orders "To ship" tab. Print preview shows the orders and not the sidebar. No millilitre text is on the sheet. Marking an order shipped is out of scope; do not test by changing fulfillment.

There is no new backend test. Say that in the pull request.

## Pull request

Open it into `main` from this branch. Title: Packing sheet. The body says what you checked. Leave this scope file in the branch.
