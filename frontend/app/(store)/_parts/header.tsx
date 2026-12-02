"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BOUTIQUE, ESSENTIALS, SYSTEMS, formatCents, scentName } from "./catalog";
import { Wordmark } from "./wordmark";
import { useShop } from "./shop";
import { FRAGRANCES, scentHref } from "./links";

const ANNOUNCEMENTS = [
  "Buy more, save more: order any 3 items and 15% comes off your entire purchase.",
  "Free shipping over $150 · Returns within 30 days",
];

type MenuLink = { label: string; href: string; meta?: string };
type Menu = { image: string; caption: string; href: string; groups: { title: string; links: MenuLink[] }[] };

const MENUS: Record<string, Menu> = {
  fragrances: {
    image: "/airone/story-notes.jpg",
    caption: "Fine home fragrance",
    href: FRAGRANCES,
    groups: [
      {
        title: "Boutique",
        links: BOUTIQUE.map((s) => ({ label: scentName(s), href: scentHref(s), meta: s.tagline?.toLowerCase() })),
      },
      {
        title: "Essentials",
        links: ESSENTIALS.map((s) => ({ label: scentName(s), href: scentHref(s), meta: s.tagline?.toLowerCase() })),
      },
      {
        title: "By format",
        links: [
          { label: "8 oz refill", href: FRAGRANCES, meta: "Essential, Studio" },
          { label: "16 oz refill", href: FRAGRANCES, meta: "Home, Estate" },
          { label: "Subscription", href: FRAGRANCES, meta: "20% off" },
        ],
      },
    ],
  },
  system: {
    image: "/airone/system-home.jpg",
    caption: "The System",
    href: "/#system",
    groups: [
      {
        title: "Diffusers",
        links: SYSTEMS.map((s) => ({ label: s.name, href: "/#system", meta: formatCents(s.priceCents) })),
      },
      {
        title: "By space",
        links: SYSTEMS.map((s) => ({ label: s.coverage, href: "/#system" })),
      },
    ],
  },
};

const NAV: { id: string; label: string; href: string; menu?: keyof typeof MENUS }[] = [
  { id: "fragrances", label: "Fragrances", href: FRAGRANCES, menu: "fragrances" },
  { id: "refills", label: "Refills", href: FRAGRANCES },
  { id: "system", label: "The System", href: "/#system", menu: "system" },
  { id: "subscription", label: "Subscription", href: "/#subscription" },
  { id: "about", label: "About", href: "/#about" },
];

function Icon({ path, label }: { path: string; label?: string }) {
  return (
    <svg aria-hidden={!label} aria-label={label} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d={path} />
    </svg>
  );
}

const ICONS = {
  search: "M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15Zm5.3-2.2L21 21",
  account: "M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm-8 9c.8-4 4-6 8-6s7.2 2 8 6",
  bag: "M5 8h14l-1 13H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2",
};

export function Header({ query = "" }: { query?: string }) {
  const { count, setBagOpen } = useShop();
  const [open, setOpen] = useState<string | null>(null);
  const [notice, setNotice] = useState(0);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNotice((n) => (n + 1) % ANNOUNCEMENTS.length), 6000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    const onDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const menu = open ? MENUS[open] : null;

  return (
    <>
      <div className="lab-type flex h-8 items-center justify-center bg-[#4a4844] px-4 text-center text-[12px] text-white">
        <p key={notice} className="truncate">{ANNOUNCEMENTS[notice]}</p>
      </div>

      <header ref={headerRef} className="sticky top-0 z-40 bg-white" onMouseLeave={() => setOpen(null)}>
        <div className="grid grid-cols-[auto_1fr_auto] border-b border-[var(--lab-rule)]">
          <Link href="/" aria-label="Aironé home" className="flex flex-col justify-center gap-1 border-r border-[var(--lab-rule)] px-4 md:px-6">
            <Wordmark tone="ink" height={16} />
            <span className="lab-type text-[10px] tracking-[0.08em] text-[var(--lab-grey)] uppercase">Home fragrance</span>
          </Link>

          <div className="min-w-0">
            <form action={FRAGRANCES} role="search" className="flex h-10 items-center gap-3 border-b border-[var(--lab-rule)] px-4">
              <Icon path={ICONS.search} />
              <label htmlFor="lab-search" className="sr-only">Search</label>
              <input
                id="lab-search"
                name="q"
                defaultValue={query}
                placeholder="Search scents, notes, rooms"
                className="lab-type h-full min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[#a5a39d]"
              />
            </form>
            <nav aria-label="Main" className="lab-scroll-x flex h-10 items-center gap-6 overflow-x-auto px-4 md:justify-center md:gap-8">
              {NAV.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="lab-nav shrink-0 border-b text-[#333230] border-transparent py-1 whitespace-nowrap hover:border-current aria-expanded:border-current"
                  aria-expanded={item.menu ? open === item.menu : undefined}
                  onMouseEnter={() => setOpen(item.menu ?? null)}
                  onFocus={() => setOpen(item.menu ?? null)}
                  onClick={() => setOpen(null)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex">
            <Link
              href={"/sign-in"}
              aria-label="Account"
              className="hidden items-center border-l border-[var(--lab-rule)] px-4 hover:bg-[var(--lab-ground)] sm:flex"
            >
              <Icon path={ICONS.account} />
            </Link>
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`}
              className="lab-type flex items-center gap-2 border-l border-[var(--lab-rule)] px-4 text-[13px] hover:bg-[var(--lab-ground)] md:px-8"
            >
              <Icon path={ICONS.bag} />
              <span>({count})</span>
            </button>
          </div>
        </div>

        {/* Mega-menu: a feature image, then the lists. Desktop only; on phones the nav links go straight through. */}
        {menu && (
          <div className="absolute inset-x-0 top-full hidden border-b border-[var(--lab-rule)] bg-white shadow-[0_24px_40px_-24px_#14110d40] md:block">
            <div className="lab-gutter mx-auto grid max-w-6xl grid-cols-[220px_1fr] gap-10 py-8">
              <Link href={menu.href} className="group block" onClick={() => setOpen(null)}>
                <span className="relative block aspect-[4/5] overflow-hidden">
                  <Image src={menu.image} alt="" fill sizes="220px" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                </span>
                <span className="lab-title mt-3 block text-[14px]">{menu.caption}</span>
                <span className="lab-link text-[12px]">View all</span>
              </Link>
              <div className="grid grid-cols-3 gap-8">
                {menu.groups.map((group) => (
                  <div key={group.title}>
                    <p className="lab-title border-b border-[var(--lab-rule)] pb-2 text-[13px]">{group.title}</p>
                    <ul className="mt-3 flex flex-col gap-2">
                      {group.links.map((link) => (
                        <li key={link.label}>
                          <Link href={link.href} className="group flex items-baseline justify-between gap-3" onClick={() => setOpen(null)}>
                            <span className="lab-nav shrink-0 text-[12px] group-hover:underline">{link.label}</span>
                            {link.meta && <span className="lab-type text-right text-[11px] text-[var(--lab-grey)]">{link.meta}</span>}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
