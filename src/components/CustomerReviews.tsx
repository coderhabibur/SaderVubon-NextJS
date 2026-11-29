"use client";

import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ZoomIn, X } from "lucide-react";
import type { ReviewImageItem } from "@/lib/woocommerce";

interface CustomerReviewsProps {
  reviews?: ReviewImageItem[];
}

export function CustomerReviews({ reviews = [] }: CustomerReviewsProps) {
  const items = reviews;
  const sliderRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const checkScroll = () => {
    if (sliderRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
      setCanScrollLeft(scrollLeft > 5);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 5);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [items.length]);

  if (items.length === 0) {
    return null;
  }

  const scroll = (direction: "left" | "right") => {
    if (sliderRef.current) {
      const scrollAmount = 340;
      sliderRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <section className="py-10 sm:py-16 lg:py-20 bg-gradient-to-b from-[#f9f8f4] to-white relative overflow-hidden">
      {/* Decorative Blur Background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-72 bg-amber-400/5 blur-3xl pointer-events-none rounded-full" />

      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-12 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 shadow-xs mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-xs sm:text-sm font-extrabold text-emerald-800 tracking-wider uppercase">
                গ্রাহক মূল্যায়ন
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-900 tracking-tight leading-tight font-heading">
              আমাদের সম্মানিত গ্রাহকদের মতামত
            </h2>
          </div>

          {/* Slider Arrow Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              aria-label="পূর্ববর্তী রিভিউ"
              className={`w-11 h-11 rounded-full bg-white shadow-md border border-gray-200 flex items-center justify-center transition-all duration-300 ${
                canScrollLeft
                  ? "hover:bg-emerald-800 hover:text-white cursor-pointer active:scale-90"
                  : "opacity-40 cursor-default"
              }`}
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
            </button>
            <button
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              aria-label="পরবর্তী রিভিউ"
              className={`w-11 h-11 rounded-full bg-white shadow-md border border-gray-200 flex items-center justify-center transition-all duration-300 ${
                canScrollRight
                  ? "hover:bg-emerald-800 hover:text-white cursor-pointer active:scale-90"
                  : "opacity-40 cursor-default"
              }`}
            >
              <ChevronRight className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Scrollable Image-Only Container */}
        <div
          ref={sliderRef}
          onScroll={checkScroll}
          className="flex gap-4 sm:gap-6 overflow-x-auto scroll-smooth py-3 px-1 snap-x snap-mandatory no-scrollbar"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {items.map((rev, idx) => (
            <div
              key={rev.id || idx}
              onClick={() => setSelectedImage(rev.image)}
              className="shrink-0 w-[240px] sm:w-[280px] md:w-[310px] p-1.5 sm:p-2 rounded-2xl bg-white border border-gray-200/90 hover:border-emerald-400 shadow-xs hover:shadow-xl hover:shadow-emerald-950/5 transition-all duration-300 snap-start relative group cursor-pointer"
              title="বড় করে দেখতে ক্লিক করুন"
            >
              <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-neutral-100">
                <Image
                  src={rev.image}
                  alt={rev.alt || `গ্রাহকের রিভিউ ${idx + 1}`}
                  fill
                  sizes="(max-width: 640px) 240px, (max-width: 768px) 280px, 310px"
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 text-emerald-950 text-xs font-bold shadow-lg">
                    <ZoomIn className="w-3.5 h-3.5 text-emerald-700" />
                    <span>বড় করে দেখুন</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl p-2 sm:p-4"
          >
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              aria-label="বন্ধ করুন"
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-all shadow-md cursor-pointer"
            >
              <X className="w-5 h-5 stroke-[2.5]" />
            </button>
            <div className="relative w-full h-[72vh] sm:h-[82vh] bg-gray-50 rounded-xl overflow-hidden">
              <Image
                src={selectedImage}
                alt="গ্রাহকের রিভিউ"
                fill
                sizes="(max-width: 1024px) 95vw, 900px"
                className="object-contain"
                priority
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
