import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ALL_SCENTS, scentName } from "../../_parts/catalog";
import { scentBySlug, scentSlug } from "../../_parts/links";
import { ScentPage } from "./scent";

type Params = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return ALL_SCENTS.map((s) => ({ slug: scentSlug(s) }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const scent = scentBySlug((await params).slug);
  return { title: scent ? `${scentName(scent)} · Aironé` : "Aironé" };
}

async function Scent({ params }: Params) {
  const scent = scentBySlug((await params).slug);
  if (!scent) notFound();
  return <ScentPage scent={scent} />;
}

/** Reading `params` inside Suspense keeps navigation between scents instant under Cache Components. */
export default function Page({ params }: Params) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <Scent params={params} />
    </Suspense>
  );
}
