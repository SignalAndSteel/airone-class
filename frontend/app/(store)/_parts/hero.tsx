"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FRAGRANCES } from "./links";

type Panel = { title: string; line: string; href: string; image: string; video?: string };

const PANELS: Panel[] = [
  {
    title: "Fragrances",
    line: "boutique and essentials…",
    href: FRAGRANCES,
    // The poster is the clip's first frame, so nothing jumps when playback starts.
    image: "/airone/airone-1-poster.jpg",
    video: "/airone/airone-1.mp4",
  },
  { title: "Refills", line: "every 30, 45 or 60 days…", href: "/#subscription", image: "/airone/story-pour.jpg" },
  { title: "The System", line: "a diffuser for every room…", href: "/#system", image: "/airone/system-home.jpg" },
  { title: "Our Story", line: "the house that smelled good…", href: "/#about", image: "/airone/story-room.jpg" },
];

/**
 * Muted, looping background film. It plays only while its panel is showing, and never for visitors
 * who ask for reduced motion (they keep the poster).
 */
function BackgroundVideo({ src, poster, playing }: { src: string; poster: string; playing: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (playing && !reduce) {
      // Autoplay can still be refused (data saver, low power); the poster stays up if so.
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [playing]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden
      className="absolute inset-0 h-full w-full object-cover object-[50%_40%]"
    />
  );
}

/**
 * Full-bleed hero split into four hairline columns. Pointing at (or tabbing to) a column swaps the
 * background behind all of them; the active column's title brightens and shows its link.
 */
export function Hero() {
  const [active, setActive] = useState(0);

  return (
    <section aria-label="Featured" className="relative h-[calc(100svh-114px)] min-h-[520px] overflow-hidden bg-[var(--lab-band)] text-white">
      {PANELS.map((panel, i) => (
        <div
          key={panel.image}
          className="absolute inset-0 transition-opacity duration-700 ease-out"
          style={{ opacity: i === active ? 1 : 0 }}
        >
          {panel.video ? (
            <BackgroundVideo src={panel.video} poster={panel.image} playing={i === active} />
          ) : (
            <Image src={panel.image} alt="" fill sizes="100vw" className="object-cover" />
          )}
        </div>
      ))}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#14110dcc] via-[#14110d33] to-[#14110d1a]" />

      <div className="relative mx-auto grid h-full max-w-5xl grid-cols-2 content-end md:grid-cols-4 md:content-stretch">
        {PANELS.map((panel, i) => (
          <Link
            key={panel.title}
            href={panel.href}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            className="group flex flex-col justify-end border-white/15 px-4 pt-6 pb-8 outline-none md:border-l md:px-5 md:pb-12 md:last:border-r"
          >
            <span
              className="lab-title text-[22px] transition-colors duration-500 md:text-[26px]"
              style={{ color: i === active ? "#ffffff" : "#ffffff8c" }}
            >
              {panel.title}
            </span>
            <span
              className="lab-type mt-2 min-h-[3em] text-[13px] transition-colors duration-500"
              style={{ color: i === active ? "#ffffffe6" : "#ffffff73" }}
            >
              {panel.line}
            </span>
            <span
              className="lab-link mt-3 text-[13px] transition-opacity duration-500 group-focus-visible:opacity-100"
              style={{ opacity: i === active ? 1 : 0 }}
            >
              View more
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
