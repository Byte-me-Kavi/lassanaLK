import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { HomeHero } from "@/components/home/home-hero";
import { LANDING_PAGES } from "@/lib/landing-pages";
import { ActiveFilters, MobileFilterButton, ProductFilters } from "@/components/product/product-filters";
import { ProductSort } from "@/components/product/product-sort";
import { ProductCard } from "@/components/product/product-card";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Product } from "@/lib/types";

export const metadata: Metadata = {
  title: { absolute: "Kandyan Arts | Custom Name Pendants, Medals & Metal Wall Art in Sri Lanka" },
  description:
    "Custom name pendants, pendants, necklaces, custom medals and laser-cut metal wall art, made to order in Sri Lanka. Delivered islandwide with cash on delivery.",
  alternates: { canonical: "/" },
};

export const revalidate = 3600;

/** Fisher–Yates shuffle (returns a new array). */
function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export default async function HomePage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const categoryParam = searchParams.category as string;
  const materialParam = searchParams.material as string;
  const sortParam = searchParams.sort as string;
  const personalizedOnly = searchParams.personalized === "1";

  const supabase = createAdminClient();
  let query = supabase
    .from("products")
    .select(`
      id, name, slug, price, compare_price, delivery_fee, short_description, stock_quantity, 
      is_customizable, is_best_seller, is_new, category_id, material_id, created_at, updated_at, is_active,
      images:product_images(id, product_id, url, is_primary),
      categories${categoryParam ? '!inner' : ''}(name, slug),
      materials${materialParam ? '!inner' : ''}(name, slug),
      reviews:reviews(rating, is_approved)
    `)
    .eq("is_active", true);

  if (categoryParam) {
    query = query.in("categories.slug", categoryParam.split(","));
  }

  if (materialParam) {
    query = query.in("materials.slug", materialParam.split(","));
  }

  if (personalizedOnly) {
    query = query.eq("is_customizable", true);
  }

  // Sorting
  if (sortParam === "price-asc") {
    query = query.order("price", { ascending: true });
  } else if (sortParam === "price-desc") {
    query = query.order("price", { ascending: false });
  } else if (sortParam === "newest") {
    query = query.order("created_at", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false }); // Default
  }

  const [{ data: rawProducts }, { data: materialsData }, { data: categoriesData }] = await Promise.all([
    query,
    supabase.from("materials").select("id, name, slug").order("name"),
    supabase.from("categories").select("id, name, slug, sort_order, image_url").eq("is_active", true).order("sort_order", { ascending: true })
  ]);

  const materials = materialsData || [];
  const categories = categoriesData || [];

  let parsedProducts: Product[] = (rawProducts || []).map((p: any) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    compare_price: p.compare_price,
    delivery_fee: p.delivery_fee,
    short_description: p.short_description,
    stock_quantity: p.stock_quantity,
    is_customizable: p.is_customizable,
    is_best_seller: p.is_best_seller,
    is_new: p.is_new,
    material_id: p.material_id,
    material: p.materials,
    images: (p.images || []).map((img: any) => ({
      id: img.id,
      product_id: img.product_id,
      url: img.url,
      is_primary: img.is_primary,
    })),
    category_id: p.category_id,
    category: p.categories,
    is_active: p.is_active,
    created_at: p.created_at,
    updated_at: p.updated_at,
    review_count: (p.reviews || []).filter((r: any) => r.is_approved).length,
    average_rating: (p.reviews || []).filter((r: any) => r.is_approved).length > 0 
      ? (p.reviews || []).filter((r: any) => r.is_approved).reduce((sum: number, r: any) => sum + r.rating, 0) / (p.reviews || []).filter((r: any) => r.is_approved).length 
      : 0,
  } as Product));

  // Default view shows the collection in a fresh random order on every visit;
  // an explicit sort (newest, price) keeps the database order.
  const explicitSort = sortParam === "newest" || sortParam === "price-asc" || sortParam === "price-desc";
  let products = explicitSort ? parsedProducts : shuffle(parsedProducts);

  // Re-keying the grid replays its stagger, so a filter change visibly lands
  const gridKey = [categoryParam, materialParam, sortParam, personalizedOnly].join("|");
  const hasFilters = Boolean(categoryParam || materialParam || personalizedOnly);

  return (
    <div className="min-h-screen pb-24">
      <HomeHero />

      <section id="shop" className="container-main scroll-mt-(--header-offset) pt-16 md:pt-24" aria-labelledby="shop-heading">
        {/* Section heading + toolbar */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="shop-heading">Shop all</h2>
            <p className="mt-2 text-muted-foreground" aria-live="polite">
              {products.length === 1 ? "1 piece" : `${products.length} pieces`}
              {hasFilters ? " match your filters" : ", ready to order"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Suspense fallback={<div className="h-11 w-24 lg:hidden" />}>
              <MobileFilterButton materials={materials} categories={categories} resultCount={products.length} />
            </Suspense>
            <Suspense fallback={<div className="h-11 w-48" />}>
              <ProductSort />
            </Suspense>
          </div>
        </div>

        {/* Category pages: real links search engines can follow */}
        <nav aria-label="Shop by category" className="mb-6 -mx-4 overflow-x-auto px-4 scrollbar-none">
          <ul className="flex w-max gap-2">
            {LANDING_PAGES.map((l) => (
              <li key={l.slug}>
                <Link
                  href={`/${l.slug}`}
                  className="press inline-flex h-9 items-center rounded-full border border-border bg-white px-4 text-sm font-medium text-brand-ink hover:border-brand-ink/40"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-start gap-10 border-t border-border pt-8">
          {/* Desktop sidebar: short enough to read in one glance */}
          <aside
            aria-label="Filters"
            className="sticky top-(--header-offset) hidden max-h-[calc(100vh-var(--header-offset)-1rem)] w-56 shrink-0 overflow-y-auto pr-1 scrollbar-none lg:block"
          >
            <Suspense fallback={<div className="h-96" />}>
              <ProductFilters materials={materials} categories={categories} />
            </Suspense>
          </aside>

          {/* Product grid */}
          <div className="min-w-0 flex-1">
            <Suspense fallback={null}>
              <ActiveFilters materials={materials} categories={categories} />
            </Suspense>
            {products.length > 0 ? (
              <div
                key={gridKey}
                className="grid-stagger grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4 xl:gap-5"
              >
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-brand-ink/20 bg-white px-6 py-20 text-center">
                <h3>No pieces match these filters</h3>
                <p className="mx-auto mt-2 max-w-sm text-muted-foreground">
                  Try removing a category or material to see more of the collection.
                </p>
                <Link
                  href="/#shop"
                  className="press mt-6 inline-flex h-11 items-center rounded-full bg-brand-ink px-6 text-sm font-semibold text-white hover:bg-brand-ink-soft"
                >
                  Clear filters
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* About the shop, in plain words: helps visitors and search engines */}
      <section className="container-main mt-24" aria-labelledby="intro-heading">
        <div className="grid gap-8 border-t border-border pt-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <h2 id="intro-heading" className="text-2xl md:text-3xl">
            Custom jewelry, medals and metal art, made in Sri Lanka
          </h2>
          <div className="space-y-4 leading-[1.75] text-foreground/80">
            <p>
              Kandyan Arts makes{" "}
              <Link href="/custom-name-pendants" className="font-medium text-brand-ink underline decoration-brand-accent underline-offset-4">custom name pendants</Link>,{" "}
              <Link href="/pendants" className="font-medium text-brand-ink underline decoration-brand-accent underline-offset-4">pendants</Link> and{" "}
              <Link href="/necklaces" className="font-medium text-brand-ink underline decoration-brand-accent underline-offset-4">necklaces</Link>,{" "}
              <Link href="/medals" className="font-medium text-brand-ink underline decoration-brand-accent underline-offset-4">custom medals</Link> for events and awards, and{" "}
              <Link href="/metal-wall-art" className="font-medium text-brand-ink underline decoration-brand-accent underline-offset-4">laser-cut metal wall art</Link>{" "}
              for homes and offices. Every piece is made to order.
            </p>
            <p>
              Add a name, a date, a logo or a photo, and we confirm the design with you on WhatsApp before we make it.
              Orders are made in 3–7 business days, delivered islandwide in 1–3 days, and paid in cash on delivery.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
