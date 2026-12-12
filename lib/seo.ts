// =============================================================
// Kandyan Arts — SEO helpers (site URL, shared copy, structured data)
// =============================================================

import { SITE_CONFIG, SOCIAL_LINKS } from "./constants";

/** Absolute site origin without a trailing slash. Set NEXT_PUBLIC_SITE_URL in production. */
export const SITE_URL = SITE_CONFIG.url.replace(/\/+$/, "");

export function absoluteUrl(path = "/") {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export const SEO_COPY = {
  defaultTitle: "Kandyan Arts | Custom Name Pendants, Medals & Metal Wall Art in Sri Lanka",
  description:
    "Custom name pendants, pendants, necklaces, custom medals and laser-cut metal wall art, made to order in Sri Lanka. Cash on delivery islandwide.",
  keywords: [
    "Kandyan Arts",
    "kandyanarts.lk",
    "custom name pendant",
    "customized pendant Sri Lanka",
    "pendants Sri Lanka",
    "name pendant Sri Lanka",
    "Sinhala name pendant",
    "custom medals Sri Lanka",
    "necklaces Sri Lanka",
    "metal wall art Sri Lanka",
    "laser cut wall art",
    "personalized gifts Sri Lanka",
    "custom jewelry Sri Lanka",
    "cash on delivery Sri Lanka",
  ],
};

/** Phone in international format, e.g. +94762553405 */
export const PHONE_E164 = `+${SITE_CONFIG.whatsappNumber.replace(/\D/g, "")}`;

/** Organisation / online store — rendered once on every storefront page. */
export function storeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "OnlineStore",
        "@id": `${SITE_URL}/#store`,
        name: SITE_CONFIG.name,
        url: SITE_URL,
        logo: absoluteUrl("/logo/kandyan-arts-badge.png"),
        image: absoluteUrl("/opengraph-image"),
        description: SEO_COPY.description,
        slogan: SITE_CONFIG.tagline,
        sameAs: [SOCIAL_LINKS.facebook],
        areaServed: { "@type": "Country", name: "Sri Lanka" },
        currenciesAccepted: SITE_CONFIG.currency,
        paymentAccepted: "Cash on delivery",
        contactPoint: {
          "@type": "ContactPoint",
          telephone: PHONE_E164,
          contactType: "customer service",
          areaServed: "LK",
          url: `https://wa.me/${SITE_CONFIG.whatsappNumber}`,
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_CONFIG.name,
        url: SITE_URL,
        inLanguage: "en-LK",
        publisher: { "@id": `${SITE_URL}/#store` },
      },
    ],
  };
}

/** Serialises JSON-LD safely for a <script> tag (escapes "<" to block injection). */
export function jsonLdString(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
