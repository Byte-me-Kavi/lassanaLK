// =============================================================
// Kandyan Arts — Keyword landing pages (one per product type)
//
// Each page targets a cluster of search phrases. Products are matched
// by category name/slug and product name, so new products appear on
// the right page automatically.
// =============================================================

import type { Product } from "@/lib/types";
import { productHaystack } from "@/lib/products";

export type LandingFaq = { q: string; a: string };

export type LandingPage = {
  slug: string;
  /** Short name used in menus, breadcrumbs and links */
  label: string;
  /** <title> (brand is appended by the layout template) */
  title: string;
  description: string;
  h1: string;
  eyebrow: string;
  intro: string;
  /** Longer copy shown under the products: [heading, paragraph][] */
  sections: [string, string][];
  faqs: LandingFaq[];
  keywords: string[];
  /** Hero image for social previews */
  image: string;
  match: (p: Product, hay: string) => boolean;
};

const DELIVERY_FAQ: LandingFaq = {
  q: "How long does delivery take in Sri Lanka?",
  a: "Each piece is made to order in 3–7 business days, then delivered islandwide by Koombiyo Delivery in 1–3 business days. You pay the courier in cash when it arrives.",
};

const COD_FAQ: LandingFaq = {
  q: "Do I need to pay online?",
  a: "No. We only take cash on delivery, anywhere in Sri Lanka. You pay when the parcel is in your hands.",
};

export const LANDING_PAGES: LandingPage[] = [
  {
    slug: "custom-name-pendants",
    label: "Custom name pendants",
    title: "Custom Name Pendants in Sri Lanka | Personalized Name Necklaces",
    description:
      "Custom name pendants made to order in Sri Lanka. Choose a design, add any name, check it with us on WhatsApp and pay cash on delivery islandwide.",
    h1: "Custom name pendants",
    eyebrow: "Personalized in Sri Lanka",
    intro:
      "Pick a design, tell us the name, and we make the pendant for you. Names, initials, couples' names and dates, finished in gold tone and delivered anywhere in the island with cash on delivery.",
    sections: [
      [
        "How to order a custom name pendant",
        "Choose a design below and type the name exactly as you want it. We check every name with you on WhatsApp before we start, so spelling, letter style and size are right. Your pendant is made in 3–7 business days and delivered to your door.",
      ],
      [
        "Couples, initials and dates",
        "Want the name in Sinhala? Message us on WhatsApp and we will tell you which designs suit Sinhala lettering. Couples' pendants, heart-and-name designs, crowns and infinity styles are popular choices for birthdays, anniversaries and gifts.",
      ],
      [
        "A gift that is only theirs",
        "A name pendant is one of the most personal gifts you can give. Add a matching chain and we deliver it anywhere in Sri Lanka.",
      ],
    ],
    faqs: [
      {
        q: "Can I get a name pendant in Sinhala?",
        a: "Message us on WhatsApp with the name and the design you like. We will tell you if it can be made in Sinhala and show you how it will look.",
      },
      {
        q: "Will I see my name before it is made?",
        a: "Yes. We confirm the name and design with you on WhatsApp before we start making your pendant.",
      },
      {
        q: "How long can the name be?",
        a: "Most designs suit names of up to about 10–12 letters. If your name is longer, message us and we will suggest the best design.",
      },
      DELIVERY_FAQ,
      COD_FAQ,
    ],
    keywords: [
      "custom name pendant",
      "name pendant Sri Lanka",
      "customized pendant",
      "personalized name necklace",
      "Sinhala name pendant",
      "couple name pendant",
    ],
    image: "/images/pendants/pendant-design-1.jpg",
    match: (_p, hay) => hay.includes("name") && hay.includes("pendant"),
  },
  {
    slug: "pendants",
    label: "Pendants",
    title: "Pendants in Sri Lanka | Gold Pendants, Name & Custom Pendants",
    description:
      "Shop gold-tone pendants in Sri Lanka: hearts, stars, butterflies, stone-set and custom name pendants. Made to order and paid cash on delivery.",
    h1: "Pendants",
    eyebrow: "Gold-tone pendants",
    intro:
      "Hearts, stars, butterflies, stone-set designs and pendants made with your own name. Every piece is finished by hand and delivered islandwide with cash on delivery.",
    sections: [
      [
        "Pendants for every occasion",
        "From a simple heart for everyday wear to a stone-set piece for a special day, our pendants are made to be worn and kept. Pair any pendant with one of our necklaces and chains.",
      ],
      [
        "Want it personalized?",
        "Most pendants can be customized. See our custom name pendants, or message us on WhatsApp with your idea and we will tell you what we can make.",
      ],
    ],
    faqs: [
      {
        q: "Do pendants come with a chain?",
        a: "It depends on the design; the product page says what is included. You can also add a chain from our necklaces collection.",
      },
      {
        q: "Will the pendant tarnish?",
        a: "We use materials chosen to resist tarnish, such as gold plating and stainless steel. Keep it away from perfume, harsh chemicals and long exposure to water to keep its shine.",
      },
      DELIVERY_FAQ,
      COD_FAQ,
    ],
    keywords: ["pendant Sri Lanka", "gold pendant", "heart pendant", "custom pendant", "pendant for girls", "pendant gift"],
    image: "/images/pendants/WhatsApp Image 2026-10-05 at 21.59.06.jpeg",
    match: (_p, hay) => hay.includes("pendant"),
  },
  {
    slug: "medals",
    label: "Medals",
    title: "Custom Medals in Sri Lanka | Sports, School & Award Medals",
    description:
      "Custom medals made in Sri Lanka for sports meets, schools, clubs, events and awards. Engraved names, logos and text. Ask for a quote on WhatsApp.",
    h1: "Custom medals",
    eyebrow: "Awards and keepsakes",
    intro:
      "Medals for sports meets, school prize givings, club events, marathons and company awards, made with your own text, logo or design. Tell us what you need and how many, and we will make them for you.",
    sections: [
      [
        "Made for your event",
        "Send us your event name, logo, year and the text you want, along with the quantity and date you need them by. We will confirm the design with you before we start.",
      ],
      [
        "Personal medals and keepsakes",
        "Not only for events: a personalized medal also makes a lasting gift for a graduation, a first race, a long-serving colleague or a proud parent.",
      ],
    ],
    faqs: [
      {
        q: "Can you add our logo or school crest?",
        a: "Yes. Send your logo or crest on WhatsApp and we will confirm how it will look on the medal before making it.",
      },
      {
        q: "Can I order medals in bulk?",
        a: "Message us on WhatsApp with the quantity and the date of your event and we will give you a price and timeline.",
      },
      DELIVERY_FAQ,
      COD_FAQ,
    ],
    keywords: ["custom medals Sri Lanka", "medals for sports meet", "school medals", "award medals", "personalized medal", "event medals"],
    image: "/opengraph-image",
    match: (_p, hay) => hay.includes("medal"),
  },
  {
    slug: "necklaces",
    label: "Necklaces",
    title: "Necklaces & Chains in Sri Lanka | Gold-Tone Necklaces",
    description:
      "Gold-tone necklaces and chains in Sri Lanka: snake, rope, box and link chains, and pendant necklaces. Delivered islandwide, cash on delivery.",
    h1: "Necklaces and chains",
    eyebrow: "Chains in every style",
    intro:
      "Snake, rope, box and link chains, plus necklaces ready to wear with a pendant. Each one is delivered islandwide and paid in cash on delivery.",
    sections: [
      [
        "Choosing a chain",
        "A fine chain suits small pendants and everyday wear, while a heavier link or rope chain stands out on its own. If you are buying a chain for a pendant, check that the pendant's loop fits the chain.",
      ],
      [
        "Pair it with a pendant",
        "Add one of our pendants or a custom name pendant to make a complete, personal necklace.",
      ],
    ],
    faqs: [
      {
        q: "What chain length should I choose?",
        a: "Around 18 inches sits at the collarbone and suits most pendants. Longer chains sit lower. The product page shows the available lengths.",
      },
      DELIVERY_FAQ,
      COD_FAQ,
    ],
    keywords: ["necklace Sri Lanka", "gold chain Sri Lanka", "chain for men", "chain for women", "pendant necklace"],
    image: "/images/chains/chain-design-g01.jpg",
    match: (_p, hay) => hay.includes("necklace") || hay.includes("chain"),
  },
  {
    slug: "metal-wall-art",
    label: "Metal wall art",
    title: "Metal Wall Art in Sri Lanka | Laser-Cut Wall Decor & Name Signs",
    description:
      "Laser-cut metal wall art, custom portraits and name signs made in Sri Lanka. Black metal wall decor for homes, offices and cafes. Cash on delivery.",
    h1: "Metal wall art",
    eyebrow: "Laser-cut in metal",
    intro:
      "Laser-cut metal wall art, custom portraits made from your photo, and desk and door name signs. Clean black metal that looks sharp on any wall, made to order in Sri Lanka.",
    sections: [
      [
        "Custom portraits from your photo",
        "Send us a photo and we turn it into a metal portrait for your wall: pets, couples, family and personal logos all work well. We share a preview with you before we cut.",
      ],
      [
        "Wall decor for homes, offices and cafes",
        "Music, nature, cityscapes and lettering pieces bring character to living rooms, offices, shops and cafes. Name signs and desk signs make a strong gift for a new office or home.",
      ],
    ],
    faqs: [
      {
        q: "Can you make wall art from my own photo or logo?",
        a: "Yes. Send the photo or logo on WhatsApp. We prepare a design preview and confirm it with you before we make it.",
      },
      {
        q: "What size can I order?",
        a: "Sizes depend on the design. The product page lists what is available, and for custom pieces we confirm the size with you on WhatsApp.",
      },
      DELIVERY_FAQ,
      COD_FAQ,
    ],
    keywords: ["metal wall art Sri Lanka", "wall decor Sri Lanka", "laser cut wall art", "custom metal portrait", "name sign Sri Lanka", "2D metal sign"],
    image: "/images/metal customize/jazz-band-metal-wall-art.jpg",
    // Whole words only: "sign" must not match "design"
    match: (_p, hay) => /\bwall\b|\bportraits?\b|\bsigns?\b|metal art/.test(hay),
  },
  {
    slug: "personalized-gifts",
    label: "Personalized gifts",
    title: "Personalized Gifts in Sri Lanka | Custom Name Gifts",
    description:
      "Personalized gifts made in Sri Lanka: custom name pendants, engraved pieces, medals and metal name signs. Delivered islandwide with cash on delivery.",
    h1: "Personalized gifts",
    eyebrow: "Made with their name",
    intro:
      "Gifts made with a name, a date or a photo: name pendants, engraved pieces, custom medals and metal portraits. Made to order and delivered islandwide.",
    sections: [
      [
        "Gifts for every occasion",
        "Birthdays, anniversaries, weddings, graduations, Valentine's Day, Avurudu and farewells. A personalized piece shows you thought about the person, not just the occasion.",
      ],
      [
        "Order early for a date",
        "Personalized items take 3–7 business days to make and 1–3 days to deliver. If you need a gift for a particular day, message us on WhatsApp and we will tell you if we can make it in time.",
      ],
    ],
    faqs: [
      {
        q: "Can you gift wrap my order?",
        a: "Message us on WhatsApp when you order and we will let you know the gift packaging options for your item.",
      },
      DELIVERY_FAQ,
      COD_FAQ,
    ],
    keywords: ["personalized gifts Sri Lanka", "custom gifts Sri Lanka", "name gifts", "birthday gift Sri Lanka", "anniversary gift Sri Lanka"],
    image: "/images/pendants/WhatsApp Image 2026-10-05 at 21.59.11.jpeg",
    match: (p) => Boolean(p.is_customizable),
  },
];

export function getLandingPage(slug: string) {
  return LANDING_PAGES.find((l) => l.slug === slug);
}

/** Products that belong on a landing page. */
export function productsForLanding(page: LandingPage, products: Product[]) {
  return products.filter((p) => page.match(p, productHaystack(p)));
}

/**
 * The most specific landing page for a product (used for breadcrumbs).
 * Order matters: name pendants before pendants, gifts last.
 */
export function landingForProduct(p: Product) {
  const hay = productHaystack(p);
  return LANDING_PAGES.filter((l) => l.slug !== "personalized-gifts").find((l) => l.match(p, hay));
}
