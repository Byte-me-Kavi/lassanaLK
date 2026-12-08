// =============================================================
// Kandyan Arts — Shared product queries for listing pages
// =============================================================

import { createAdminClient } from "@/lib/supabase/admin";
import type { Product } from "@/lib/types";

/** Columns needed to render product cards. */
export const PRODUCT_CARD_COLUMNS = `
  id, name, slug, price, compare_price, delivery_fee, short_description, stock_quantity,
  is_customizable, is_best_seller, is_new, category_id, material_id, created_at, updated_at, is_active,
  images:product_images(id, product_id, url, is_primary),
  categories(name, slug),
  materials(name, slug),
  reviews:reviews(rating, is_approved)
`;

type Row = Record<string, unknown> & {
  images?: { id: string; product_id: string; url: string; is_primary: boolean }[] | null;
  reviews?: { rating: number; is_approved: boolean }[] | null;
  categories?: unknown;
  materials?: unknown;
};

/** Maps a products row (with the joins above) to the Product shape used by cards. */
export function mapProductRow(row: Row): Product {
  const approved = (row.reviews || []).filter((r) => r.is_approved);
  return {
    ...(row as unknown as Product),
    material: row.materials,
    category: row.categories,
    images: (row.images || []).map((img) => ({
      id: img.id,
      product_id: img.product_id,
      url: img.url,
      is_primary: img.is_primary,
    })),
    review_count: approved.length,
    average_rating: approved.length ? approved.reduce((sum, r) => sum + r.rating, 0) / approved.length : 0,
  } as Product;
}

/** All active products, newest first. */
export async function fetchActiveProducts(): Promise<Product[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("products")
    .select(PRODUCT_CARD_COLUMNS)
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  return ((data || []) as Row[]).map(mapProductRow);
}

/** Text used to match a product to a landing page: category, name and slug. */
export function productHaystack(p: Product) {
  const cat = Array.isArray(p.category) ? p.category[0] : p.category;
  return `${cat?.name ?? ""} ${cat?.slug ?? ""} ${p.name} ${p.slug}`.toLowerCase();
}
