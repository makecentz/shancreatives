import type { Review } from "./types";

/** Published real reviews win; samples only fill an empty section. */
export function pickStoreReviews(real: Review[], samples: Review[], limit = 6): Review[] {
  const published = real.filter((r) => r.isPublished && !r.isSample);
  return (published.length ? published : samples).slice(0, limit);
}

export function averageRating(reviews: Review[]): number | null {
  const real = reviews.filter((r) => !r.isSample);
  if (!real.length) return null;
  return Math.round((real.reduce((s, r) => s + r.rating, 0) / real.length) * 10) / 10;
}
