import { Suspense } from "react";
import { Collection } from "./collection";

export const metadata = {
  title: "Fragrances — Boutique and Essentials",
  description: "Ten fragrance refills. Boutique No. 01–06 and Essentials No. 01–04.",
};

/** The search box submits here as `?q=`; reading it needs a Suspense boundary for prerendering. */
export default function FragrancesPage() {
  return (
    <Suspense>
      <Collection />
    </Suspense>
  );
}
