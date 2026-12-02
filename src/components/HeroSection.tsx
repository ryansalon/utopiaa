"use client";

import React, { useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Sparkles, Plus } from "lucide-react";
import { CAFE_INFO } from "@/data/cafe";
import { MENU_ITEMS } from "@/data/menu";
import { useCafe } from "@/context/CafeContext";

export function HeroSection() {
  const { timeMood, setTimeMood, setIsChatOpen, addToCart } = useCafe();
  const sectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.0, 1.07]);

  const featuredItem =
    timeMood === "sunset"
      ? MENU_ITEMS.find((m) => m.id === "utopia-spanish-latte") ?? MENU_ITEMS[0]
      : MENU_ITEMS.find((m) => m.id === "toasted-banana-bread") ?? MENU_ITEMS[0];

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[96vh] sm:min-h-screen w-full flex flex-col justify-end overflow-hidden bg-[#0A1510]"
    >
      {/* Full-bleed gallery photograph with subtle scroll parallax — zero bulky floating overlays */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="absolute inset-0 will-change-transform"
      >
        <AnimatePresence mode="sync">
          <motion.img
            key={timeMood}
            src={timeMood === "sunset" ? "/images/hero-sunset.jpg" : "/images/hero-morning.jpg"}
            alt={
              timeMood === "sunset"
                ? "Utopia Café cliffside deck at 5 PM sunset overlooking White Island, Camiguin"
                : "Utopia Café cliffside deck in 8 AM highland morning light overlooking White Island"
            }
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </AnimatePresence>

        {/* Clean architectural gradient scrim anchored at the bottom */}
        <div
          className={`absolute inset-0 transition-colors duration-700 ${
            timeMood === "sunset"
              ? "bg-gradient-to-t from-[#08120E]/92 via-[#0A1712]/32 to-[#0A1510]/24"
              : "bg-gradient-to-t from-[#08120E]/88 via-[#0A1712]/28 to-[#0A1510]/20"
          }`}
        />
      </motion.div>

      {/* Architectural Headline + Bottom 1px Hairline Control Strip */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-10 pt-36 pb-8 sm:pb-10 text-white">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl"
        >
          <h1 className="font-display text-[2.85rem] sm:text-6xl lg:text-[5.25rem] font-medium leading-[0.98] tracking-[-0.045em]">
            Highland coffee above White Island.
          </h1>
          <p className="mt-5 max-w-[48ch] text-base sm:text-lg leading-[1.55] text-white/80 font-normal">
            Specialty espresso, house-baked banana bread, and panoramic views from the Quiboro ridge near Mt. Hibok-Hibok.
          </p>
        </motion.div>

        {/* Crisp 1px Architectural Bottom Rail */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 sm:mt-14 pt-6 border-t border-white/22 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center"
        >
          {/* Left: Verified Data Coordinates */}
          <div className="lg:col-span-4 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-white/80 tabular-nums">
            <span>{CAFE_INFO.rating.score} ★ / {CAFE_INFO.rating.reviewCount} REVIEWS</span>
            <span className="text-white/35">|</span>
            <span>08:00 – 20:00</span>
            <span className="text-white/35 hidden sm:inline">|</span>
            <span className="hidden sm:inline">6PG5+W5W</span>
          </div>

          {/* Center: Minimal Inline Morning / Sunset Switcher + Featured Quick-Add */}
          <div className="lg:col-span-4 flex flex-wrap items-center justify-between lg:justify-center gap-4">
            <div className="inline-flex items-center border border-white/25 rounded-[4px] p-0.5 bg-black/25 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setTimeMood("morning")}
                className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.04em] rounded-[2px] transition-colors cursor-pointer ${
                  timeMood === "morning" ? "bg-white text-[#0E1A15] font-semibold" : "text-white/75 hover:text-white"
                }`}
              >
                08:00 Morning
              </button>
              <button
                type="button"
                onClick={() => setTimeMood("sunset")}
                className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.04em] rounded-[2px] transition-colors cursor-pointer ${
                  timeMood === "sunset" ? "bg-white text-[#0E1A15] font-semibold" : "text-white/75 hover:text-white"
                }`}
              >
                17:00 Sunset
              </button>
            </div>

            <button
              type="button"
              onClick={(e) => addToCart(featuredItem, undefined, 1, e.currentTarget)}
              className="inline-flex items-center gap-2 text-xs text-white/88 hover:text-white transition-colors cursor-pointer group"
            >
              <span className="underline underline-offset-4 decoration-white/35 group-hover:decoration-white">
                {featuredItem.name}
              </span>
              <span className="inline-flex items-center gap-0.5 font-mono text-[11px] px-2 py-0.5 border border-white/30 rounded-[3px] group-hover:bg-white group-hover:text-[#0E1A15] transition-colors tabular-nums">
                <Plus className="h-3 w-3" />
                ₱{featuredItem.price}
              </span>
            </button>
          </div>

          {/* Right: Precision Actions */}
          <div className="lg:col-span-4 flex flex-wrap items-center lg:justify-end gap-2.5">
            <a
              href="#menu"
              className="group btn-white px-6 text-sm"
            >
              <span>Order Menu</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
            <button
              type="button"
              onClick={() => setIsChatOpen(true)}
              className="btn-ghost-light px-5 text-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#E8A44A]" />
              <span>AI Barista</span>
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
