"use client";

import React, { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  SlidersHorizontal,
  Plus,
  Check,
  Sparkles,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { MENU_CATEGORIES, MENU_ITEMS, MenuCategory, MoodTag, MenuItem } from "@/data/menu";
import { useCafe } from "@/context/CafeContext";

const MOOD_FILTERS: ("All" | MoodTag)[] = ["All", "Bestseller", "Beat the Heat", "Sunset Pairing", "House Baked"];

export function MenuSection() {
  const { addToCart, setCustomizingItem, setIsChatOpen } = useCafe();
  const [activeCategory, setActiveCategory] = useState<"all" | MenuCategory>("all");
  const [activeMood, setActiveMood] = useState<"All" | MoodTag>("All");
  const [query, setQuery] = useState("");
  const [addedId, setAddedId] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const trackRef = useRef<HTMLDivElement | null>(null);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      if (activeCategory !== "all" && item.category !== activeCategory) return false;
      if (activeMood !== "All" && !item.tags.includes(activeMood)) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [activeCategory, activeMood, query]);

  const syncScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const left = el.scrollLeft;

    setCanPrev(left > 6);
    setCanNext(left < maxScroll - 6);
    setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, left / maxScroll)) : 1);

    const firstCard = el.querySelector<HTMLElement>("[data-carousel-card]");
    if (firstCard) {
      const cardStep = firstCard.offsetWidth + 24; // card width + gap-6 (24px)
      const idx = Math.round(left / cardStep);
      setActiveIndex(Math.min(Math.max(0, idx), Math.max(0, filteredItems.length - 1)));
    }
  }, [filteredItems.length]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: 0, behavior: "smooth" });
    setActiveIndex(0);
    const timer = setTimeout(syncScrollState, 120);
    return () => clearTimeout(timer);
  }, [activeCategory, activeMood, query, syncScrollState]);

  useEffect(() => {
    syncScrollState();
    window.addEventListener("resize", syncScrollState);
    return () => window.removeEventListener("resize", syncScrollState);
  }, [syncScrollState]);

  const scrollByCards = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>("[data-carousel-card]");
    const step = firstCard ? firstCard.offsetWidth + 24 : 380;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const scrollToIndex = (index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>("[data-carousel-card]");
    const step = firstCard ? firstCard.offsetWidth + 24 : 380;
    el.scrollTo({ left: index * step, behavior: "smooth" });
  };

  const handleQuickAdd = (item: MenuItem, el: HTMLElement) => {
    addToCart(item, undefined, 1, el);
    setAddedId(item.id);
    setTimeout(() => setAddedId((curr) => (curr === item.id ? null : curr)), 900);
  };

  const formatIdx = (n: number) => String(n + 1).padStart(2, "0");

  return (
    <section id="menu" className="bg-white border-b border-[var(--border)] overflow-x-clip">
      {/* Header Band */}
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10 pt-20 sm:pt-24 pb-8 border-b border-[var(--border)]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-medium tracking-[-0.045em] leading-[1.0] text-[var(--ink)]">
              The Menu
            </h2>
            <p className="mt-3.5 text-base text-[var(--ink-muted)] max-w-[52ch] leading-relaxed">
              Swipe or glide through our cliffside espresso, ceremonial matcha, warm banana bread, and savory plates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ink-muted)]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter menu..."
                aria-label="Search menu items"
                className="w-full h-10 rounded-[4px] border border-[var(--border-strong)] bg-white pl-9 pr-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 focus:border-[var(--pine)] focus:outline-none transition-colors"
              />
            </div>

            <button
              type="button"
              onClick={() => setIsChatOpen(true)}
              className="btn-outline h-10 min-h-0 px-4 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5 text-[var(--calamansi)]" />
              <span>AI Pairing</span>
            </button>
          </div>
        </div>

        {/* Category Underline Tabs + Carousel Controls */}
        <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex flex-wrap gap-6" role="tablist" aria-label="Menu categories">
            {MENU_CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`relative pb-2 text-sm font-medium transition-colors cursor-pointer ${
                    isSelected ? "text-[var(--ink)]" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  <span>{cat.label}</span>
                  {isSelected && (
                    <motion.span
                      layoutId="menu-underline"
                      className="absolute left-0 right-0 bottom-0 h-[2px] bg-[var(--pine)]"
                      transition={{ type: "spring", stiffness: 460, damping: 36 }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4">
            {/* Mood Filter Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              {MOOD_FILTERS.map((mood) => {
                const active = activeMood === mood;
                return (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => setActiveMood(mood)}
                    className={`h-7 rounded-[3px] px-2.5 font-mono text-[11px] uppercase tracking-[0.03em] border transition-colors cursor-pointer ${
                      active
                        ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                        : "border-[var(--border)] bg-white text-[var(--ink-muted)] hover:border-[var(--pine)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {mood}
                  </button>
                );
              })}
            </div>

            {/* Live Slide Counter */}
            {filteredItems.length > 0 && (
              <div className="flex items-center pl-2 lg:border-l lg:border-[var(--border)]">
                <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                  <span className="text-[var(--ink)] font-semibold">{formatIdx(activeIndex)}</span>
                  {" / "}
                  {String(filteredItems.length).padStart(2, "0")}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Horizontal Editorial Carousel Stage */}
      <div className="mx-auto max-w-[1440px] py-12 sm:py-16">
        {filteredItems.length === 0 ? (
          <div className="px-5 sm:px-10 py-14 text-center">
            <p className="font-display text-2xl font-medium text-[var(--ink)]">No items match that filter.</p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("all");
                setActiveMood("All");
                setQuery("");
              }}
              className="mt-5 btn-pine px-6 text-sm"
            >
              Reset Menu
            </button>
          </div>
        ) : (
          <>
            <div className="relative">
              {/* Left Navigation Button beside the products */}
              <button
                type="button"
                onClick={() => scrollByCards(-1)}
                disabled={!canPrev}
                aria-label="Previous menu item"
                className={`absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-[var(--pine)]/25 bg-white/95 backdrop-blur-sm text-[var(--ink)] shadow-[0_8px_24px_-8px_rgba(14,26,21,0.28)] hover:bg-[var(--pine)] hover:text-white hover:border-[var(--pine)] active:scale-95 transition-all duration-200 cursor-pointer ${
                  canPrev ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              {/* Right Navigation Button beside the products */}
              <button
                type="button"
                onClick={() => scrollByCards(1)}
                disabled={!canNext}
                aria-label="Next menu item"
                className={`absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-[var(--pine)]/25 bg-white/95 backdrop-blur-sm text-[var(--ink)] shadow-[0_8px_24px_-8px_rgba(14,26,21,0.28)] hover:bg-[var(--pine)] hover:text-white hover:border-[var(--pine)] active:scale-95 transition-all duration-200 cursor-pointer ${
                  canNext ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
              >
                <ArrowRight className="h-4 w-4" />
              </button>

              <div
                ref={trackRef}
                onScroll={syncScrollState}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") scrollByCards(1);
                  if (e.key === "ArrowLeft") scrollByCards(-1);
                }}
                aria-label="Utopia Café Menu Carousel"
                className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth px-5 sm:px-18 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus:outline-none"
              >
              <AnimatePresence mode="popLayout">
                {filteredItems.map((item, idx) => {
                  const justAdded = addedId === item.id;
                  const isFocused = idx === activeIndex;
                  return (
                    <motion.article
                      key={item.id}
                      data-carousel-card
                      layout
                      initial={{ opacity: 0, x: 24, scale: 0.98 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{
                        duration: 0.34,
                        delay: Math.min(idx * 0.035, 0.2),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`group snap-start shrink-0 w-[82vw] sm:w-[340px] lg:w-[370px] flex flex-col border bg-white rounded-[4px] overflow-hidden transition-all duration-300 ${
                        isFocused
                          ? "border-[var(--pine)] shadow-[0_14px_34px_-18px_rgba(14,26,21,0.22)]"
                          : "border-[var(--border)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      {/* Sharp Gallery Photo Frame */}
                      <div className="relative aspect-[4/4] w-full overflow-hidden bg-[var(--surface)] border-b border-[var(--border)]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image}
                          alt={item.name}
                          draggable={false}
                          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                        />
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="bg-[#0E1A15]/85 backdrop-blur-xs px-2 py-0.5 font-mono text-[10px] tracking-[0.06em] text-white rounded-[2px] tabular-nums">
                            {formatIdx(idx)}
                          </span>
                          {item.tags[0] && (
                            <span className="bg-white/94 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--ink)] rounded-[2px]">
                              {item.tags[0]}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                        <div>
                          <div className="flex items-baseline justify-between gap-3">
                            <h3 className="font-display text-lg font-medium tracking-[-0.025em] text-[var(--ink)] leading-snug">
                              {item.name}
                            </h3>
                            <span className="shrink-0 font-mono text-base font-medium text-[var(--matcha)] tabular-nums">
                              ₱{item.price}
                            </span>
                          </div>
                          <p className="mt-2.5 text-sm text-[var(--ink-muted)] leading-[1.6] line-clamp-2">
                            {item.description}
                          </p>
                        </div>

                        {/* Precision Architectural Actions */}
                        <div className="mt-6 pt-4 border-t border-[var(--border)] flex items-center gap-2">
                          {item.customizable ? (
                            <>
                              <button
                                type="button"
                                onClick={() => setCustomizingItem(item)}
                                className="flex-1 btn-outline h-10 min-h-0 px-3 text-xs"
                              >
                                <SlidersHorizontal className="h-3.5 w-3.5" />
                                <span>Customize</span>
                              </button>
                              <button
                                type="button"
                                onClick={(e) => handleQuickAdd(item, e.currentTarget)}
                                className={`flex-1 h-10 min-h-0 px-3 text-xs ${
                                  justAdded ? "btn-matcha" : "btn-pine"
                                }`}
                              >
                                {justAdded ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                                <span>{justAdded ? "Added" : "Add"}</span>
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => handleQuickAdd(item, e.currentTarget)}
                              className={`w-full h-10 min-h-0 px-4 text-xs ${
                                justAdded ? "btn-matcha" : "btn-pine"
                              }`}
                            >
                              {justAdded ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                              <span className="tabular-nums">
                                {justAdded ? "Added to Order" : `Add to Order · ₱${item.price}`}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
              </div>
            </div>

            {/* Bottom Architectural Progress Rail & Quick Jump Ticks */}
            <div className="mt-6 px-5 sm:px-10 flex items-center justify-between gap-6">
              <div className="relative h-[2px] flex-1 bg-[var(--border)] overflow-hidden">
                <motion.div
                  animate={{ width: `${Math.max(12, scrollProgress * 100)}%` }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full bg-[var(--pine)]"
                />
              </div>

              <div className="hidden sm:flex items-center gap-1.5">
                {filteredItems.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToIndex(idx)}
                    aria-label={`Jump to ${item.name}`}
                    className={`h-1.5 transition-all duration-200 cursor-pointer ${
                      idx === activeIndex
                        ? "w-6 bg-[var(--pine)]"
                        : "w-1.5 bg-[var(--border-strong)] hover:bg-[var(--ink-muted)]"
                    }`}
                  />
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
