"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Sparkles, Star, MapPin, Sun, Sunset, Clock } from "lucide-react";
import { CAFE_INFO } from "@/data/cafe";
import { MENU_ITEMS } from "@/data/menu";
import { useCafe } from "@/context/CafeContext";

export function HeroSection() {
  const { timeMood, setTimeMood, setIsChatOpen, addToCart } = useCafe();

  const featuredPairing =
    timeMood === "sunset"
      ? {
          label: "5 PM Golden Hour Pairing",
          item: MENU_ITEMS.find((m) => m.id === "utopia-spanish-latte") ?? MENU_ITEMS[0],
          note: "Pre-order ahead for the 4:30 PM cliffside sunset rush.",
        }
      : {
          label: "8 AM Highland Pairing",
          item: MENU_ITEMS.find((m) => m.id === "toasted-banana-bread") ?? MENU_ITEMS[0],
          note: "Warm off the griddle with clear White Island visibility.",
        };

  return (
    <section className="relative min-h-[92vh] sm:min-h-screen w-full flex flex-col justify-end overflow-hidden bg-[#0A1914]">
      {/* Interactive Atmospheric Photography Crossfade */}
      <div className="absolute inset-0">
        <AnimatePresence mode="sync">
          <motion.img
            key={timeMood}
            src={timeMood === "sunset" ? "/images/hero-sunset.jpg" : "/images/hero-morning.jpg"}
            alt={
              timeMood === "sunset"
                ? "Utopia Café cliffside wooden terrace at 5 PM sunset overlooking White Island and the Bohol Sea"
                : "Utopia Café cliffside terrace in crisp morning light overlooking White Island, Camiguin"
            }
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </AnimatePresence>

        {/* Botanical forest-shadow scrim for crisp legibility */}
        <div
          className={`absolute inset-0 transition-colors duration-700 ${
            timeMood === "sunset"
              ? "bg-gradient-to-t from-[#091712]/92 via-[#0D1E18]/44 to-[#0A1914]/30"
              : "bg-gradient-to-t from-[#091712]/88 via-[#0C1D17]/36 to-[#0A1914]/25"
          }`}
        />
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 pt-28 pb-10 sm:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          {/* Left 8 Columns — Display Typography & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-8 text-white"
          >
            {/* Verified Fact Strip */}
            <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-white/90">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Star className="h-4 w-4 fill-[#F0AC4A] text-[#F0AC4A]" />
                <span className="tabular-nums font-semibold">{CAFE_INFO.rating.score}</span>
                <span className="text-white/75 tabular-nums">({CAFE_INFO.rating.reviewCount} Google reviews)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-white/85">
                <MapPin className="h-4 w-4 text-[#5ED39F]" />
                <span>Brgy. Quiboro, Mambajao · White Island Overlook</span>
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.35rem] font-semibold leading-[1.03] tracking-[-0.035em] max-w-3xl">
              Highland coffee on the cliff above White Island.
            </h1>

            <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-white/85">
              Perched near the Mt. Hibok-Hibok Volcano Observatory. Order specialty espresso, toasted banana bread, and savory plates ahead for morning breeze or the 5 PM Camiguin sunset.
            </p>

            {/* Primary & Secondary Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#menu"
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[var(--matcha)] hover:bg-[var(--matcha-hover)] text-white px-6 py-3.5 text-sm sm:text-base font-semibold transition-all active:scale-[0.98]"
              >
                <span>Browse Menu &amp; Order</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => setIsChatOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 bg-[#0A1914]/50 hover:bg-[#0A1914]/75 text-white px-6 py-3.5 text-sm sm:text-base font-medium backdrop-blur-sm transition-colors cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-[#F0AC4A]" />
                <span>Ask AI Barista</span>
              </button>
            </div>
          </motion.div>

          {/* Right 4 Columns — Interactive Daylight/Sunset Switcher & Live Pairing */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4 flex flex-col gap-3"
          >
            <div className="rounded-2xl border border-white/18 bg-[#0A1914]/70 backdrop-blur-md p-4 text-white">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-medium text-white/80 inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#F0AC4A]" />
                  <span>Preview the Cliffside Light</span>
                </span>
                <span className="font-mono text-[11px] text-white/70 tabular-nums">
                  {CAFE_INFO.hours.summary}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-xl bg-black/35 p-1">
                <button
                  type="button"
                  onClick={() => setTimeMood("morning")}
                  className={`relative flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    timeMood === "morning" ? "text-[#102820]" : "text-white/75 hover:text-white"
                  }`}
                >
                  {timeMood === "morning" && (
                    <motion.span
                      layoutId="hero-mood-pill"
                      className="absolute inset-0 rounded-lg bg-white"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  )}
                  <Sun className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">8 AM Morning</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTimeMood("sunset")}
                  className={`relative flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    timeMood === "sunset" ? "text-white" : "text-white/75 hover:text-white"
                  }`}
                >
                  {timeMood === "sunset" && (
                    <motion.span
                      layoutId="hero-mood-pill"
                      className="absolute inset-0 rounded-lg bg-[var(--matcha)]"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  )}
                  <Sunset className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">5 PM Sunset</span>
                </button>
              </div>

              {/* Contextual Pairing Quick-Add */}
              <div className="mt-3.5 pt-3.5 border-t border-white/15 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#F0AC4A]">{featuredPairing.label}</p>
                  <p className="text-sm font-semibold text-white truncate">{featuredPairing.item.name}</p>
                  <p className="text-xs text-white/70 line-clamp-1">{featuredPairing.note}</p>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(featuredPairing.item)}
                  className="shrink-0 rounded-full bg-white hover:bg-[var(--surface)] text-[#102820] px-3.5 py-2 text-xs font-semibold font-mono tabular-nums transition-transform active:scale-95 cursor-pointer"
                >
                  +₱{featuredPairing.item.price}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
