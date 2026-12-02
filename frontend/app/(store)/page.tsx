import Image from "next/image";
import Link from "next/link";
import { BOUTIQUE, CADENCES, ESSENTIALS, STORY, SUBSCRIBE_PERCENT_OFF, SYSTEMS, scentId } from "./_parts/catalog";
import { Footer } from "./_parts/footer";
import { Header } from "./_parts/header";
import { Hero } from "./_parts/hero";
import { FRAGRANCES } from "./_parts/links";
import { ScentTile, SystemTile } from "./_parts/tiles";

function SectionHead({ title, line, href }: { title: string; line: string; href?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 pb-8 text-center">
      <h2 className="lab-title text-[24px]">{title}</h2>
      <p className="lab-type text-[13px] text-[var(--lab-grey)]">{line}</p>
      {href && (
        <Link href={href} className="lab-link text-[12px]">
          View all
        </Link>
      )}
    </div>
  );
}

/** Home: hero columns, then hairline grids, then the house's own words. */
export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />

        <section className="lab-gutter mx-auto max-w-6xl py-16 md:py-20">
          <SectionHead title="Boutique" line="no. 01 – no. 06…" href={FRAGRANCES} />
          <div className="lab-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {BOUTIQUE.map((s) => (
              <ScentTile key={scentId(s)} scent={s} withButton />
            ))}
          </div>
        </section>

        <section className="lab-gutter mx-auto max-w-6xl pb-16 md:pb-20">
          <SectionHead title="Essentials" line="no. 01 – no. 04…" href={FRAGRANCES} />
          <div className="lab-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {ESSENTIALS.map((s) => (
              <ScentTile key={scentId(s)} scent={s} withButton />
            ))}
          </div>
        </section>

        <section id="system" className="lab-gutter mx-auto max-w-6xl scroll-mt-28 pb-16 md:pb-20">
          <SectionHead title="The System" line="waterless diffusers, sized to the room…" />
          <div className="lab-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {SYSTEMS.map((s) => (
              <SystemTile key={s.id} system={s} />
            ))}
          </div>
        </section>

        <section id="subscription" className="scroll-mt-28 border-y border-[var(--lab-rule)] bg-white">
          <div className="lab-gutter mx-auto grid max-w-6xl md:grid-cols-[1fr_1fr]">
            <div className="relative aspect-[4/3] md:aspect-auto">
              <Image src="/airone/story-pour.jpg" alt="Oil poured into a glass" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-col justify-center gap-5 py-12 md:py-16 md:pl-14">
              <h2 className="lab-title text-[24px]">Subscription</h2>
              <p className="lab-type text-[14px] leading-relaxed text-[var(--lab-grey)]">
                your refill, back before it runs out… {SUBSCRIBE_PERCENT_OFF}% off every bottle, delivered every{" "}
                {CADENCES.join(", ").replace(/, (\d+)$/, " or $1")} days. swap the scent, skip a month or pause from your account.
              </p>
              <dl className="lab-grid grid grid-cols-3 text-center">
                {CADENCES.map((days) => (
                  <div key={days} className="py-4">
                    <dt className="lab-title text-[22px]">{days}</dt>
                    <dd className="lab-type text-[11px] text-[var(--lab-grey)]">days</dd>
                  </div>
                ))}
              </dl>
              <div>
                <Link href={FRAGRANCES} className="lab-btn">Choose a scent</Link>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="lab-gutter mx-auto max-w-6xl scroll-mt-28 py-16 md:py-24">
          <p className="lab-type mx-auto max-w-3xl text-center text-[17px] leading-relaxed md:text-[20px]">“{STORY.quote}”</p>
          <div className="lab-grid mt-14 grid md:grid-cols-3">
            {STORY.chapters.map((c) => (
              <article key={c.n} className="bg-white p-6 md:p-8">
                <p className="lab-type text-[12px] text-[var(--lab-grey)]">{c.n}</p>
                <h3 className="lab-title mt-2 text-[18px]">{c.title}</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-[var(--lab-grey)]">{c.body}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
