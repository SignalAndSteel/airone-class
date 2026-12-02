/**
 * Static catalog until the storefront reads the API. Customer-facing names are the collection and
 * number (`Boutique No. 01`, slug `boutique-no-01`). Supplier names stay on the API's internalRef
 * and never appear here. Notes are preliminary.
 */
export type CollectionName = "Boutique" | "Essentials";

export type DraftScent = {
  collection: CollectionName;
  number: string;
  notes: string;
  tone: string;
  /** Short character line, shown on the tile. */
  tagline?: string;
  /** The one-sentence blend. */
  description?: string;
  longDescription?: string;
  pyramid?: { top: string[]; heart: string[]; base: string[] };
  perfectFor?: string[];
  /** Short character words shown as chips on the product. */
  profile?: string[];
  /** One line that sets the scene. */
  inspiration?: string;
  caption?: string;
};

type ScentDraft = {
  number: string;
  tone: string;
  tagline: string;
  blend: string;
  notes: string;
  pyramid: { top: string[]; heart: string[]; base: string[] };
};

function scent(collection: CollectionName, input: ScentDraft): DraftScent {
  return {
    collection,
    number: input.number,
    tone: input.tone,
    tagline: input.tagline,
    notes: input.notes,
    description: input.blend,
    longDescription: input.blend,
    pyramid: input.pyramid,
  };
}

/** Boutique, No. 01 to No. 06. */
export const BOUTIQUE: DraftScent[] = [
  scent("Boutique", {
    number: "01",
    tone: "#8a8f72",
    tagline: "Warm, inviting and sophisticated.",
    blend: "A refined blend of fresh citrus, rich woods and soft musk.",
    notes: "bergamot · mahogany · musk",
    pyramid: { top: ["Bergamot"], heart: ["Mahogany"], base: ["Soft musk"] },
  }),
  scent("Boutique", {
    number: "02",
    tone: "#c4a882",
    tagline: "Refreshing yet sophisticated.",
    blend: "Vibrant grapefruit meets delicate florals and earthy woods.",
    notes: "grapefruit · jasmine · patchouli",
    pyramid: {
      top: ["Pink grapefruit"],
      heart: ["Cyclamen", "Jasmine"],
      base: ["Patchouli", "Warm spices", "Woods"],
    },
  }),
  scent("Boutique", {
    number: "03",
    tone: "#a89878",
    tagline: "Grounding.",
    blend: "A grounding blend of creamy sandalwood, earthy vetiver and warm amber.",
    notes: "cedarwood · sandalwood · amberwood",
    pyramid: { top: ["Cedarwood"], heart: ["Sandalwood", "Vetiver"], base: ["Amberwood"] },
  }),
  scent("Boutique", {
    number: "04",
    tone: "#7a5340",
    tagline: "Rich leather and warm amber.",
    blend: "Rich leather and aromatic spices unfold into smooth sandalwood and warm amber.",
    notes: "cardamom · leather · sandalwood",
    pyramid: {
      top: ["Cardamom", "Lemon", "Leather"],
      heart: ["Sandalwood", "Cedarwood", "Cinnamon"],
      base: ["Amber", "Vetiver", "Musk"],
    },
  }),
  scent("Boutique", {
    number: "05",
    tone: "#b08968",
    tagline: "Distinctive and timeless.",
    blend: "An expressive blend of aromatic spices, smoky woods and soft leather.",
    notes: "cardamom · sandalwood · leather",
    pyramid: {
      top: ["Cardamom", "Violet"],
      heart: ["Iris", "Sandalwood", "Cedarwood"],
      base: ["Leather", "Musk", "Smoky woods"],
    },
  }),
  scent("Boutique", {
    number: "06",
    tone: "#d9d3c5",
    tagline: "Calming.",
    blend: "A calming blend of delicate white tea, refreshing aloe and comforting woods.",
    notes: "white tea · aloe · sandalwood",
    pyramid: {
      top: ["White tea", "Aloe vera"],
      heart: ["Cedarwood", "Vanilla"],
      base: ["Sandalwood", "Amber", "Musk"],
    },
  }),
];

/** Essentials, No. 01 to No. 04. */
export const ESSENTIALS: DraftScent[] = [
  scent("Essentials", {
    number: "01",
    tone: "#9aaa96",
    tagline: "Clean and welcoming.",
    blend: "A refreshing blend of delicate white tea, fresh greens and soft musk.",
    notes: "cucumber · white tea · musk",
    pyramid: {
      top: ["Cucumber", "Coriander", "Green leaves"],
      heart: ["White tea", "Jasmine", "Violet"],
      base: ["Thyme", "Soft musk"],
    },
  }),
  scent("Essentials", {
    number: "02",
    tone: "#e0c2a8",
    tagline: "Fruity freshness, a smooth woody finish.",
    blend: "A grapefruit-forward interpretation of sandalwood with a slightly fruity freshness and a smooth woody finish.",
    notes: "grapefruit · sandalwood · cedarwood",
    pyramid: {
      top: ["Pink grapefruit", "Bright citrus"],
      heart: ["Sandalwood", "Soft fruity accords"],
      base: ["Cedarwood", "Musk"],
    },
  }),
  scent("Essentials", {
    number: "03",
    tone: "#8c5a52",
    tagline: "Rich and elegantly sweet.",
    blend: "A captivating blend of delicate florals, golden amber and luminous woods.",
    notes: "saffron · jasmine · amberwood",
    pyramid: {
      top: ["Saffron", "Jasmine"],
      heart: ["Amberwood", "Ambergris accord"],
      base: ["Cedarwood", "Fir resin"],
    },
  }),
  scent("Essentials", {
    number: "04",
    tone: "#8aa0a6",
    tagline: "Crisp, breezy and inviting.",
    blend: "Refreshing coastal air meets sparkling citrus and delicate florals.",
    notes: "bergamot · jasmine · musk",
    pyramid: {
      top: ["Bergamot", "Marine accords"],
      heart: ["Jasmine", "Soft florals"],
      base: ["Light woods", "Clean musk"],
    },
  }),
];


export const PRICES = { eightOz: "$79", sixteenOz: "$120", subscribeOff: "20%" };

export const NAV = ["Fragrances", "Diffusers", "Find Your Scent", "For Business"];

export const STEPS = [
  { n: "I", title: "Find your scent", body: "Three questions: the room, the mood, the space." },
  { n: "II", title: "Pair it with a system", body: "The diffuser and the refill it holds, added together." },
  { n: "III", title: "Let it come back", body: "Refills every 30, 45 or 60 days. Skip or pause anytime." },
];

/* ---- Sizes, prices and subscription cadences ---- */

export type Size = "8oz" | "16oz";
export const SIZES: { id: Size; label: string }[] = [
  { id: "8oz", label: "8 oz" },
  { id: "16oz", label: "16 oz" },
];

/** Money is integer cents. */
export const PRICE_CENTS: Record<Size, number> = { "8oz": 7900, "16oz": 12000 };
export const SUBSCRIBE_PERCENT_OFF = 20;
export const CADENCES = [30, 45, 60] as const;
export type Cadence = (typeof CADENCES)[number];

export function unitCents(size: Size, subscribe: boolean): number {
  const base = PRICE_CENTS[size];
  return subscribe ? base - Math.round((base * SUBSCRIBE_PERCENT_OFF) / 100) : base;
}

/* ---- Bag pricing: the earlier site's rules (airone/src/lib/cart-context.tsx and commerce.ts) ---- */

/** Any 3 items or more: 15% off the entire purchase. */
export const BULK_MIN_ITEMS = 3;
export const BULK_PERCENT_OFF = 15;
/** $10 off each scent bought alongside a system. */
export const BUNDLE_OFF_CENTS = 1000;
/** Flat standard shipping; free when the order, after discounts, reaches $150. */
export const FLAT_SHIPPING_CENTS = 1000;
export const FREE_SHIPPING_CENTS = 15000;

export type PricedLine = { kind: "scent" | "system"; unitCents: number; qty: number; cadence: Cadence | null };

export type BagTotals = {
  subtotalCents: number;
  /** Scent + system pairs, each worth $10 off. */
  bundleCount: number;
  bundleCents: number;
  bulkEligible: boolean;
  bulkCents: number;
  /** One-time items still needed for the 15% (0 once it applies). */
  itemsToBulk: number;
  shippingCents: number;
  totalCents: number;
};

/**
 * The earlier site's maths, in integer cents. It had no subscriptions, so its discounts apply to one-time
 * items only; subscription lines keep their own 20% and do not stack with these.
 */
export function bagTotals(lines: PricedLine[]): BagTotals {
  const once = lines.filter((l) => l.cadence === null);
  const subtotalCents = lines.reduce((n, l) => n + l.unitCents * l.qty, 0);
  const onceCents = once.reduce((n, l) => n + l.unitCents * l.qty, 0);
  const onceCount = once.reduce((n, l) => n + l.qty, 0);

  const bulkEligible = onceCount >= BULK_MIN_ITEMS;
  const bulkCents = bulkEligible ? Math.round((onceCents * BULK_PERCENT_OFF) / 100) : 0;

  const systems = once.filter((l) => l.kind === "system").reduce((n, l) => n + l.qty, 0);
  const scents = once.filter((l) => l.kind === "scent").reduce((n, l) => n + l.qty, 0);
  const bundleCount = Math.min(systems, scents);
  const bundleCents = bundleCount * BUNDLE_OFF_CENTS;

  const payable = Math.max(0, subtotalCents - bulkCents - bundleCents);
  const shippingCents = lines.length === 0 || payable >= FREE_SHIPPING_CENTS ? 0 : FLAT_SHIPPING_CENTS;

  return {
    subtotalCents,
    bundleCount,
    bundleCents,
    bulkEligible,
    bulkCents,
    itemsToBulk: Math.max(0, BULK_MIN_ITEMS - onceCount),
    shippingCents,
    totalCents: payable + shippingCents,
  };
}

export function formatCents(cents: number): string {
  const dollars = Math.floor(cents / 100);
  const rest = cents % 100;
  return rest === 0 ? `$${dollars}` : `$${dollars}.${String(rest).padStart(2, "0")}`;
}

export const ALL_SCENTS: DraftScent[] = [...BOUTIQUE, ...ESSENTIALS];
/** Slug shared with the API, bag lines and bottle photos: `boutique-no-01`. */
export const scentId = (s: DraftScent) => `${s.collection.toLowerCase()}-no-${s.number}`;
export const scentName = (s: DraftScent) => `${s.collection} No. ${s.number}`;
/** What every scent product is. The collection lives in the name. */
export const SCENT_TYPE = "Fragrance refill";

/* ---- The System: diffusers (from the earlier site) ---- */

export type DraftSystem = {
  id: string;
  name: string;
  type: string;
  description: string;
  /** Where it reaches, as the earlier site states it. Empty where it gave no figure. */
  coverage: string;
  tankMl: number;
  /** The refill bottle size this system takes. */
  refill: Size;
  priceCents: number;
  preOrder: boolean;
  image: string;
};

export const SYSTEMS: DraftSystem[] = [
  {
    id: "essential",
    name: "Aironé Essential",
    type: "Personal Nebulizing Diffuser",
    description: "Compact, waterless scent diffuser for personal spaces.",
    coverage: "Bedrooms, studies, personal spaces",
    tankMl: 400,
    refill: "8oz",
    priceCents: 9900,
    preOrder: true,
    image: "/airone/system-essential.jpg",
  },
  {
    id: "studio",
    name: "Aironé Studio",
    type: "Desktop Diffuser",
    description: "Refined desktop diffuser with precision atomization.",
    coverage: "Rooms up to 800 sq ft",
    tankMl: 120,
    refill: "8oz",
    priceCents: 12900,
    preOrder: false,
    image: "/airone/system-studio.jpg",
  },
  {
    id: "home",
    name: "Aironé Home",
    type: "Whole-Home HVAC Diffuser",
    description: "High performance HVAC scent system for the whole home.",
    coverage: "Up to 8,000 sq ft",
    tankMl: 1000,
    refill: "16oz",
    priceCents: 29900,
    preOrder: true,
    image: "/airone/system-home.jpg",
  },
  {
    id: "estate",
    name: "Aironé Estate",
    type: "Lobby & Estate Aroma Tower",
    description: "Floor-standing aroma tower for estates and grand entryways.",
    coverage: "Up to 3,000 sq ft",
    tankMl: 1000,
    refill: "16oz",
    priceCents: 34900,
    preOrder: true,
    image: "/airone/system-estate.jpg",
  },
];

export const PRE_ORDER_NOTE = "Pre-order: paid today, ships as soon as it is back in stock.";

/* ---- The scent quiz (questions and scoring from the earlier site) ---- */

export type QuizOption = {
  label: string;
  sub: string;
  /** Points toward a scent, keyed by its slug (`boutique-no-01`). Numbers collide across collections. */
  scores: Record<string, number>;
  system?: "small" | "large";
};

export const QUIZ: { id: string; question: string; options: QuizOption[] }[] = [
  {
    id: "space",
    question: "Which room are you scenting first?",
    options: [
      { label: "Entryway or living room", sub: "The first impression", scores: { "boutique-no-01": 3, "essentials-no-03": 1 }, system: "large" },
      { label: "Office or library", sub: "Focus and quiet", scores: { "boutique-no-05": 3, "boutique-no-03": 1 }, system: "small" },
      { label: "Bedroom or primary suite", sub: "Wind-down", scores: { "boutique-no-06": 2, "boutique-no-03": 1 }, system: "small" },
      { label: "Bathroom or guest space", sub: "Fresh and clean", scores: { "essentials-no-01": 3, "essentials-no-04": 1 }, system: "small" },
    ],
  },
  {
    id: "mood",
    question: "How should the room feel when someone walks in?",
    options: [
      { label: "Polished and modern", sub: "Boutique hotel energy", scores: { "boutique-no-01": 3 } },
      { label: "Warm and grounded", sub: "Woods, leather, calm", scores: { "boutique-no-03": 3, "boutique-no-04": 1 } },
      { label: "Rich and memorable", sub: "The one guests ask about", scores: { "essentials-no-03": 3, "boutique-no-04": 1 } },
      { label: "Light and airy", sub: "Coastal and relaxed", scores: { "essentials-no-04": 3, "boutique-no-02": 1 } },
    ],
  },
  {
    id: "scale",
    question: "How much space needs to be covered?",
    options: [
      { label: "A single room", sub: "Up to 800 sq ft", scores: {}, system: "small" },
      { label: "A few connected rooms", sub: "Open concept living", scores: {}, system: "small" },
      { label: "The whole home", sub: "Through the HVAC", scores: {}, system: "large" },
      { label: "A lobby or large estate", sub: "Commercial scale", scores: {}, system: "large" },
    ],
  },
];

/** Same rules as the earlier site: highest score wins the scent; more "large" votes than "small" means 16 oz. */
export function quizResult(answers: QuizOption[]): { scent: DraftScent; size: Size; systems: DraftSystem[] } {
  const totals: Record<string, number> = {};
  for (const answer of answers) {
    for (const [number, points] of Object.entries(answer.scores)) totals[number] = (totals[number] ?? 0) + points;
  }
  const best = Object.entries(totals).sort((x, y) => y[1] - x[1])[0]?.[0] ?? "boutique-no-01";
  const large = answers.filter((x) => x.system === "large").length > answers.filter((x) => x.system === "small").length;
  const size: Size = large ? "16oz" : "8oz";
  return {
    scent: ALL_SCENTS.find((b) => scentId(b) === best) ?? BOUTIQUE[0],
    size,
    systems: SYSTEMS.filter((sys) => sys.refill === size),
  };
}

/* ---- Story, shipping and newsletter copy (from the earlier site) ---- */

export const STORY = {
  eyebrow: "Our story",
  quote:
    "People might not remember the address, the roof condition, or the layout… but they always remembered the house that smelled good.",
  chapters: [
    {
      n: "01",
      title: "The Discovery",
      body: "Aironé began in an unexpected place: real estate. As a home flipper, I spent years walking through properties that were staged beautifully but felt forgettable once you left. That's when I realized scent wasn't just an accessory. It was a memory trigger.",
    },
    {
      n: "02",
      title: "The Evolution",
      body: "What started as a tool for real estate quickly grew into something more. Business owners began asking how they could create that same feeling in their spaces, places where first impressions, comfort, and atmosphere matter.",
    },
    {
      n: "03",
      title: "The Mission",
      body: "At its core, Aironé isn't about selling diffusers. It's about helping spaces leave a lasting impression.",
    },
  ],
  images: { room: "/airone/story-room.jpg", pour: "/airone/story-pour.jpg" },
};

export const NEWSLETTER = {
  eyebrow: "The Aironé List",
  body: "One email or two a month, no more. First access to new fragrances and systems, restock alerts, subscriber-only offers, and short notes on how to scent a space well. Unsubscribe in one click, any time. We never share your email.",
};

export const INSTAGRAM_URL = "https://www.instagram.com/airone_collection";

/** Answers use only what the earlier site states. */
export const QUESTIONS = [
  {
    q: "Do I need an account to check out?",
    a: "No. Checkout never needs one. An account holds your orders, one-tap reorder and your subscription.",
  },
  {
    q: "How do subscriptions work?",
    a: "Refills arrive every 30, 45 or 60 days at 20% off. Swap the scent, skip a month, pause or move the date from your account.",
  },
  {
    q: "Which refill fits which system?",
    a: "Every scent comes in 8 oz ($79) or 16 oz ($120), poured from the same oil. The 8 oz refills Essential and Studio; the 16 oz refills Home and Estate.",
  },
  {
    q: "What does shipping cost?",
    a: "Standard shipping is a flat $10, and orders of $150 or more ship free. Delivery within Bell County, Texas is complimentary.",
  },
  {
    q: "I bought as a guest. Where is my order?",
    a: "Look up any order with its number and your email.",
  },
];

