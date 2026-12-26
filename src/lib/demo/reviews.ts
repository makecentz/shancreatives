import type { Review } from "../types";

/**
 * Placeholder reviews that show the layout until the owner adds real ones in
 * Admin -> Reviews. They are never stored, are labelled "Sample review" on the
 * storefront, use "Sample customer" instead of a person's name, and disappear
 * as soon as one real review is published. They are not testimonials.
 */
const sample = (n: number, rating: number, title: string, body: string): Review => ({
  id: `sample-review-${n}`,
  customerName: `Sample customer ${n}`,
  customerLocation: null,
  rating,
  title,
  body,
  productId: null,
  productName: null,
  productSlug: null,
  isPublished: true,
  reviewedOn: "2026-01-01",
  isSample: true,
});

export const sampleReviews: Review[] = [
  sample(1, 5, "Sample review: custom shirt", "This is where a customer's review of a custom shirt will appear: how it fit, how the print looked, and how the order went."),
  sample(2, 5, "Sample review: crochet doll", "This is where a customer's review of a crochet doll will appear, in their own words, once the shop owner adds it."),
  sample(3, 5, "Sample review: gift order", "This is where a customer's review of a handmade gift will appear, along with their star rating."),
];
