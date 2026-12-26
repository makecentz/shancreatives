import "server-only";
import { cache } from "react";
import { isDemoMode } from "../env";
import { sampleReviews } from "../demo/reviews";
import { pickStoreReviews } from "../reviews";
import type { Review } from "../types";
import { supabaseServer } from "../supabase/server";

const SELECT = "id, customer_name, customer_location, rating, title, body, product_id, is_published, reviewed_on, products(name, slug)";

type Row = {
  id: string; customer_name: string; customer_location: string | null; rating: number; title: string | null; body: string;
  product_id: string | null; is_published: boolean; reviewed_on: string;
  products: { name: string; slug: string } | { name: string; slug: string }[] | null;
};

export function mapReview(r: Row): Review {
  const p = Array.isArray(r.products) ? r.products[0] : r.products;
  return {
    id: r.id,
    customerName: r.customer_name,
    customerLocation: r.customer_location,
    rating: Number(r.rating),
    title: r.title,
    body: r.body,
    productId: r.product_id,
    productName: p?.name ?? null,
    productSlug: p?.slug ?? null,
    isPublished: r.is_published,
    reviewedOn: r.reviewed_on,
  };
}

/** Published reviews, newest first. RLS hides unpublished ones from visitors. */
export const getPublishedReviews = cache(async (): Promise<Review[]> => {
  if (isDemoMode()) return [];
  const sb = await supabaseServer();
  const { data, error } = await sb.from("reviews").select(SELECT).eq("is_published", true).order("reviewed_on", { ascending: false }).order("created_at", { ascending: false });
  if (error) {
    // Table not created yet (reviews SQL not run): show samples rather than break the homepage.
    console.error("reviews:", error.message);
    return [];
  }
  return ((data ?? []) as Row[]).map(mapReview);
});

/** Homepage reviews: real published ones, or labelled samples while there are none. */
export async function getStoreReviews(limit = 6): Promise<Review[]> {
  return pickStoreReviews(await getPublishedReviews(), sampleReviews, limit);
}

/** Real reviews for one product (no samples on product pages). */
export async function getProductReviews(productId: string): Promise<Review[]> {
  return (await getPublishedReviews()).filter((r) => r.productId === productId);
}

/** Every review, for Admin -> Reviews. */
export async function getAdminReviews(): Promise<{ reviews: Review[]; tableMissing: boolean }> {
  if (isDemoMode()) return { reviews: [], tableMissing: false };
  const sb = await supabaseServer();
  const { data, error } = await sb.from("reviews").select(SELECT).order("reviewed_on", { ascending: false }).order("created_at", { ascending: false });
  if (error) return { reviews: [], tableMissing: true };
  return { reviews: ((data ?? []) as Row[]).map(mapReview), tableMissing: false };
}
