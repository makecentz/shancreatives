"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import type { ProductMedia } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ProductGallery({ media, overlay }: { media: ProductMedia[]; overlay?: React.ReactNode }) {
  const [active, setActive] = React.useState(0);
  const [zoomed, setZoomed] = React.useState(false);
  const current = media[active];
  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      {media.length > 1 ? (
        <div className="flex gap-3 overflow-x-auto md:flex-col" role="tablist" aria-label="Product images">
          {media.map((m, i) => (
            <button
              key={m.id}
              role="tab"
              aria-selected={i === active}
              aria-label={`Show image ${i + 1}`}
              onClick={() => setActive(i)}
              className={cn("size-20 shrink-0 overflow-hidden rounded-xl border-2 bg-store-cream transition-colors", i === active ? "border-store-ink" : "border-transparent hover:border-store-border")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt="" className="h-full w-full object-contain p-1" />
            </button>
          ))}
        </div>
      ) : null}
      <div className="relative flex-1 overflow-hidden rounded-3xl bg-store-cream">
        {current ? (
          <button
            type="button"
            onClick={() => setZoomed(true)}
            aria-label={`Enlarge image: ${current.alt}`}
            className="group block w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-store-ink"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.url} alt={current.alt} className="aspect-square w-full object-contain p-6 transition-transform duration-300 group-hover:scale-[1.02]" />
            <span className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-store-ink ring-1 ring-store-border">
              <ZoomIn className="size-3.5" aria-hidden />
              Click to enlarge
            </span>
          </button>
        ) : (
          <div className="aspect-square" />
        )}
        {active === 0 ? overlay : null}
      </div>
      {zoomed && current ? (
        <ImageLightbox media={media} index={active} onIndexChange={setActive} onClose={() => setZoomed(false)} />
      ) : null}
    </div>
  );
}

/**
 * Full-screen image popout. Uses the native <dialog> so Escape, focus trapping
 * and the page behind it being inert come from the browser.
 */
export function ImageLightbox({
  media,
  index,
  onIndexChange,
  onClose,
}: {
  media: ProductMedia[];
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}) {
  const ref = React.useRef<HTMLDialogElement>(null);
  const many = media.length > 1;
  const current = media[index];
  const step = React.useCallback((d: number) => onIndexChange((index + d + media.length) % media.length), [index, media.length, onIndexChange]);

  React.useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={current?.alt ?? "Product image"}
      onClose={onClose}
      onClick={(e) => {
        // A click on the dark backdrop (not the image or a button) closes it.
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      onKeyDown={(e) => {
        if (!many) return;
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-black/85"
    >
      <div className="pointer-events-none flex h-full w-full items-center justify-center p-4 sm:p-10">
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={current.url}
            alt={current.alt}
            className="pointer-events-auto max-h-full max-w-full rounded-2xl bg-white object-contain shadow-2xl"
          />
        ) : null}
      </div>
      <button
        type="button"
        onClick={() => ref.current?.close()}
        aria-label="Close enlarged image"
        autoFocus
        className="absolute right-4 top-4 inline-flex size-11 items-center justify-center rounded-full bg-white text-store-ink shadow-lg transition-transform hover:scale-105"
      >
        <X className="size-5" aria-hidden />
      </button>
      {many ? (
        <>
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous image"
            className="absolute left-4 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-store-ink shadow-lg transition-transform hover:scale-105"
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next image"
            className="absolute right-4 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-store-ink shadow-lg transition-transform hover:scale-105"
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
          <p className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-store-ink">
            {index + 1} / {media.length}
          </p>
        </>
      ) : null}
    </dialog>
  );
}
