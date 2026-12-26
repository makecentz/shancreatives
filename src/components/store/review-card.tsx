import { Star } from "lucide-react";
import Link from "next/link";
import type { Review } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

export function StarRow({ rating, className }: { rating: number; className?: string }) {
  return (
    <div className={cn("flex gap-0.5 text-store-butter-deep", className)} role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={cn("size-4", i < rating ? "fill-current" : "opacity-30")} />)}
    </div>
  );
}

export function ReviewCard({ review, showProduct = true, className }: { review: Review; showProduct?: boolean; className?: string }) {
  return (
    <figure className={cn("flex h-full flex-col rounded-3xl bg-white p-7 ring-1 ring-store-ink/5", review.isSample && "border border-dashed border-store-ink/20 ring-0", className)}>
      <div className="flex items-center justify-between gap-3">
        <StarRow rating={review.rating} />
        {review.isSample ? <span className="rounded-full bg-store-cream px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-store-muted">Sample review</span> : null}
      </div>
      {review.title ? <p className="mt-4 font-heading text-base font-semibold">{review.title}</p> : null}
      <blockquote className={cn("mt-2 flex-1 text-sm leading-relaxed", review.isSample ? "italic text-store-muted" : "text-store-ink/80")}>
        {review.isSample ? review.body : <>&ldquo;{review.body}&rdquo;</>}
      </blockquote>
      <figcaption className="mt-6 border-t border-store-ink/10 pt-4 text-sm">
        <span className="font-semibold">{review.customerName}</span>
        {review.customerLocation ? <span className="text-store-muted"> · {review.customerLocation}</span> : null}
        {!review.isSample ? <span className="block text-xs text-store-muted">{formatDate(review.reviewedOn)}</span> : null}
        {showProduct && review.productName && review.productSlug ? (
          <Link href={`/products/${review.productSlug}`} className="mt-1 block text-xs text-store-rose underline-offset-4 hover:underline">{review.productName}</Link>
        ) : null}
      </figcaption>
    </figure>
  );
}
