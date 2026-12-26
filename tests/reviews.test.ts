import { describe, expect, it } from "vitest";
import { sampleReviews } from "@/lib/demo/reviews";
import { averageRating, pickStoreReviews } from "@/lib/reviews";
import type { Review } from "@/lib/types";

const real = (id: string, rating: number, isPublished = true): Review => ({
  id, customerName: "Jo B.", customerLocation: null, rating, title: null, body: "Lovely.", productId: null,
  productName: null, productSlug: null, isPublished, reviewedOn: "2026-12-01",
});

describe("storefront reviews", () => {
  it("shows labelled samples only while there are no published real reviews", () => {
    const shown = pickStoreReviews([], sampleReviews);
    expect(shown.length).toBe(3);
    expect(shown.every((r) => r.isSample && r.customerName.startsWith("Sample customer"))).toBe(true);
    expect(pickStoreReviews([real("h", 5, false)], sampleReviews).every((r) => r.isSample)).toBe(true);
  });

  it("replaces every sample once one real review is published", () => {
    const shown = pickStoreReviews([real("a", 5), real("h", 4, false)], sampleReviews);
    expect(shown.map((r) => r.id)).toEqual(["a"]);
  });

  it("caps the number shown", () => {
    const many = Array.from({ length: 10 }, (_, i) => real(String(i), 5));
    expect(pickStoreReviews(many, sampleReviews, 6)).toHaveLength(6);
  });

  it("never counts samples toward the star average", () => {
    expect(averageRating(sampleReviews)).toBeNull();
    expect(averageRating([real("a", 5), real("b", 4)])).toBe(4.5);
  });
});
