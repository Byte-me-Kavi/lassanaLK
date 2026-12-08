import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { JsonLd } from "@/components/seo/json-ld";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { LANDING_PAGES, getLandingPage, productsForLanding } from "@/lib/landing-pages";
import { fetchActiveProducts } from "@/lib/products";
import { absoluteUrl } from "@/lib/seo";
import { formatPrice } from "@/lib/utils";
import { createWhatsAppLink } from "@/lib/whatsapp";

// Only the configured landing pages exist; anything else is a 404
export const dynamicParams = false;
export const revalidate = 3600;

export function generateStaticParams() {
  return LANDING_PAGES.map((l) => ({ landing: l.slug }));
}

export async function generateMetadata(props: { params: Promise<{ landing: string }> }): Promise<Metadata> {
  const { landing } = await props.params;
  const page = getLandingPage(landing);
  if (!page) return {};
  const path = `/${page.slug}`;
  return {
    title: { absolute: `${page.title} | Kandyan Arts` },
    description: page.description,
    keywords: page.keywords,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      siteName: "Kandyan Arts",
      locale: "en_LK",
      title: page.title,
      description: page.description,
      images: [{ url: page.image, alt: page.h1 }],
    },
    twitter: { card: "summary_large_image", title: page.title, description: page.description, images: [page.image] },
  };
}

export default async function LandingPage(props: { params: Promise<{ landing: string }> }) {
  const { landing } = await props.params;
  const page = getLandingPage(landing);
  if (!page) notFound();

  const all = await fetchActiveProducts();
  // Best sellers first, then newest
  const products = productsForLanding(page, all).sort(
    (a, b) => Number(Boolean(b.is_best_seller)) - Number(Boolean(a.is_best_seller))
  );
  const minPrice = products.length ? Math.min(...products.map((p) => p.price)) : null;
  const pageUrl = absoluteUrl(`/${page.slug}`);
  const others = LANDING_PAGES.filter((l) => l.slug !== page.slug);
  const askLink = createWhatsAppLink(`Hi Kandyan Arts,\n\nI'd like to ask about ${page.label.toLowerCase()}.`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#page`,
        url: pageUrl,
        name: page.h1,
        description: page.description,
        isPartOf: { "@id": `${absoluteUrl("/")}#website` },
        about: page.keywords.slice(0, 3).map((name) => ({ "@type": "Thing", name })),
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: products.length,
          itemListElement: products.slice(0, 40).map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: absoluteUrl(`/products/${p.slug}`),
            name: p.name,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: page.label, item: pageUrl },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: page.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="pb-24">
      <JsonLd data={jsonLd} />

      {/* Header */}
      <section className="border-b border-border bg-brand-sand/50">
        <div className="container-main py-10 md:py-14">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center text-sm text-muted-foreground">
            <Link href="/" className="transition-colors hover:text-brand-ink">Home</Link>
            <ChevronRight className="mx-1.5 h-4 w-4 shrink-0" />
            <span className="font-medium text-foreground" aria-current="page">{page.label}</span>
          </nav>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-accent-deep sm:text-sm">
            {page.eyebrow}
          </p>
          <h1 className="mt-3">{page.h1}</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">{page.intro}</p>
          <p className="mt-5 text-sm font-medium text-brand-ink" aria-live="polite">
            {products.length === 0
              ? "Made to your order"
              : products.length === 1
                ? "1 design"
                : `${products.length} designs`}
            {minPrice !== null && <> · from {formatPrice(minPrice, false)}</>}
            {" · "}Cash on delivery islandwide
          </p>
        </div>
      </section>

      {/* Products */}
      <section className="container-main pt-10" aria-label={`${page.label} designs`}>
        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:gap-5">
            {products.map((product, i) => (
              <ProductCard key={product.id} product={product} priority={i < 4} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-brand-ink/20 bg-white px-6 py-16 text-center">
            <h2 className="text-2xl">Made to your order</h2>
            <p className="mx-auto mt-2 max-w-md text-muted-foreground">
              Tell us what you need, how many and by when, and we will send you a design and price on WhatsApp.
            </p>
            <a
              href={askLink}
              target="_blank"
              rel="noopener noreferrer"
              className="press mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-brand-ink px-6 text-sm font-semibold text-white hover:bg-brand-ink-soft"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Ask on WhatsApp
            </a>
          </div>
        )}
      </section>

      {/* Guide */}
      <section className="container-main mt-20 grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="space-y-8">
          {page.sections.map(([heading, body]) => (
            <div key={heading}>
              <h2 className="text-2xl md:text-3xl">{heading}</h2>
              <p className="mt-3 max-w-prose leading-[1.75] text-foreground/80">{body}</p>
            </div>
          ))}
        </div>

        <div>
          <h2 className="text-2xl md:text-3xl">Questions</h2>
          <div className="mt-4 divide-y divide-border border-y border-border">
            {page.faqs.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-brand-ink">
                  {f.q}
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-2 leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
          <a
            href={askLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-ink underline decoration-brand-accent underline-offset-4"
          >
            <WhatsAppIcon className="h-4 w-4" />
            Something else? Ask us on WhatsApp
          </a>
        </div>
      </section>

      {/* Internal links */}
      <nav aria-label="More from Kandyan Arts" className="container-main mt-20">
        <h2 className="text-xl">Explore more</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {others.map((l) => (
            <li key={l.slug}>
              <Link
                href={`/${l.slug}`}
                className="press inline-flex h-10 items-center rounded-full border border-border bg-white px-4 text-sm font-medium text-brand-ink hover:border-brand-ink/40"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
