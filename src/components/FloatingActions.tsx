"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";
import { siteConfig } from "@/config/site";
import { WhatsAppIcon, PhoneSolidIcon } from "@/components/icons/BrandIcons";

export function FloatingActions() {
  const pathname = usePathname();
  const [showBackTop, setShowBackTop] = useState(false);
  const [hasStickyBuyBar, setHasStickyBuyBar] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const isProductPage = pathname?.startsWith("/product/");

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setShowBackTop(y > 300);
      setHasStickyBuyBar(Boolean(isProductPage && y > 450));
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      setScrollProgress(progress);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isProductPage]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - scrollProgress);

  return (
    <div
      className={`fixed ${
        hasStickyBuyBar ? "bottom-36" : "bottom-20"
      } md:bottom-6 right-3.5 md:right-6 z-40 flex flex-col items-center gap-2.5 transition-[bottom] duration-300`}
    >
      {/* 1. WhatsApp */}
      <a
        href={siteConfig.social.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp-এ যোগাযোগ করুন"
        className="group relative w-11 h-11 md:w-12 md:h-12 rounded-full bg-gradient-to-br from-[#2ee66d] via-[#25D366] to-[#129b4b] text-white shadow-[0_6px_20px_rgba(37,211,102,0.38)] hover:shadow-[0_8px_24px_rgba(37,211,102,0.5)] flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 animate-float-bob"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/50 animate-wa-ripple"
        />
        <WhatsAppIcon className="relative z-10 w-7 h-7 md:w-8 md:h-8 transition-transform duration-300 group-hover:rotate-6" />
        <span className="hidden md:block pointer-events-none absolute right-full mr-3 px-2.5 py-1 rounded-lg bg-gray-900/90 text-white text-xs font-semibold whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 shadow-md">
          WhatsApp
        </span>
      </a>

      {/* 2. Phone Call */}
      <a
        href={`tel:${siteConfig.contact.phone}`}
        aria-label="কল করুন"
        className="group relative w-11 h-11 md:w-12 md:h-12 rounded-full bg-gradient-to-br from-[#0f7a44] via-[#063b23] to-[#032415] hover:from-[#138f50] hover:to-[#063b23] text-white ring-1 ring-amber-400/40 shadow-[0_6px_20px_rgba(6,59,35,0.42)] hover:shadow-[0_8px_24px_rgba(245,158,11,0.3)] flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-[#0d6437]/45 animate-wa-ripple [animation-delay:1.2s]"
        />
        <PhoneSolidIcon className="relative z-10 w-5 h-5 md:w-6 md:h-6 animate-phone-ring drop-shadow-xs" />
        <span className="hidden md:block pointer-events-none absolute right-full mr-3 px-2.5 py-1 rounded-lg bg-gray-900/90 text-white text-xs font-semibold whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 shadow-md">
          {siteConfig.contact.phone}
        </span>
      </a>

      {/* 3. Back to Top */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="উপরে যান"
        className={`group relative w-11 h-11 md:w-12 md:h-12 rounded-full bg-white/95 backdrop-blur-md hover:bg-gradient-to-br hover:from-[#0f7a44] hover:via-[#063b23] hover:to-[#032415] text-[#063b23] hover:text-amber-300 shadow-[0_6px_20px_rgba(6,59,35,0.2)] hover:shadow-[0_8px_24px_rgba(245,158,11,0.28)] flex items-center justify-center transition-all duration-300 cursor-pointer hover:scale-110 active:scale-95 ${
          showBackTop
            ? "opacity-100 scale-100"
            : "opacity-0 scale-75 pointer-events-none h-0! border-0 overflow-hidden -my-1"
        }`}
      >
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full -rotate-90"
          viewBox="0 0 44 44"
          aria-hidden="true"
        >
          <circle
            cx="22"
            cy="22"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.14"
            strokeWidth="2.5"
          />
          <circle
            cx="22"
            cy="22"
            r={radius}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-[stroke-dashoffset] duration-150 ease-out"
          />
        </svg>
        <ArrowUp className="relative z-10 w-5 h-5 stroke-[2.5] animate-arrow-float transition-transform duration-300 group-hover:-translate-y-0.5" />
        <span className="hidden md:block pointer-events-none absolute right-full mr-3 px-2.5 py-1 rounded-lg bg-gray-900/90 text-white text-xs font-semibold whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 shadow-md">
          উপরে যান
        </span>
      </button>
    </div>
  );
}
