"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, SlidersHorizontal, Plus, Sparkles } from "lucide-react";
import { MENU_CATEGORIES, MENU_ITEMS, MenuCategory, MoodTag } from "@/data/menu";
import { useCafe } from "@/context/CafeContext";

const MOOD_FILTERS: ("All" | MoodTag)[] = ["All", "Bestseller", "Beat the Heat", "Sunset Pairing", "House Baked"];

export function MenuSection() {
  const { addToCart, setCustomizingItem, setIsChatOpen } = useCafe();
  const [activeCategory, setActiveCategory] = useState<"all" | MenuCategory>("all");
  const [activeMood, setActiveMood] = useState<"All" | MoodTag>("All");
  const [query, setQuery] = useState("");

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

  return (
    <section id="menu" className="py-20 sm:py-28 bg-white">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.07] text-[var(--ink)]">
              Crafted for the ridge. Ready when you arrive.
            </h2>
            <p className="mt-3.5 text-base sm:text-lg text-[var(--ink-muted)] max-w-xl leading-relaxed">
              Order specialty espresso, matcha, warm banana bread, and savory plates for sunset arrival, counter pickup, or Mambajao delivery.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            className="self-start lg:self-end inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--matcha)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] transition-colors cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-[var(--calamansi)]" />
            <span>Not sure what to pick? Ask AI Barista</span>
          </button>
        </div>

        {/* Filter Controls */}
        <div className="mt-10 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Menu categories">
            {MENU_CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? "text-white"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)] bg-[var(--surface)]"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="menu-cat-pill"
                      className="absolute inset-0 rounded-full bg-[var(--pine)]"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ink-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search coffee, banana bread..."
              aria-label="Search menu items"
              className="w-full rounded-full border border-[var(--border)] bg-[var(--surface)] pl-10 pr-4 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/75 focus:bg-white focus:border-[var(--matcha)] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Mood Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {MOOD_FILTERS.map((mood) => {
            const active = activeMood === mood;
            return (
              <button
                key={mood}
                type="button"
                onClick={() => setActiveMood(mood)}
                className={`rounded-full px-3.5 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? "border-[var(--matcha)] bg-[var(--matcha-soft)] text-[var(--matcha)]"
                    : "border-[var(--border)] bg-white text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {mood}
              </button>
            );
          })}
        </div>

        {/* Menu Grid */}
        {filteredItems.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
            <p className="font-display text-xl font-semibold text-[var(--ink)]">No menu items match that filter.</p>
            <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
              Try clearing your search or switching back to the full menu.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("all");
                setActiveMood("All");
                setQuery("");
              }}
              className="mt-4 rounded-full bg-[var(--pine)] text-white px-5 py-2 text-sm font-medium cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className="group flex flex-col rounded-2xl border border-[var(--border)] bg-white overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B6C9BE]"
                >
                  {/* Editorial Photo */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    {item.tags[0] && (
                      <span className="absolute top-3 left-3 rounded-full bg-[#102820]/88 backdrop-blur-sm px-3 py-1 text-[11px] font-medium text-white">
                        {item.tags[0]}
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-[var(--ink)] leading-snug">
                          {item.name}
                        </h3>
                        <span className="shrink-0 font-mono text-[15px] font-semibold text-[var(--matcha)] tabular-nums">
                          ₱{item.price}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-[var(--ink-muted)] leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="mt-5 pt-4 border-t border-[var(--border)]/80 flex items-center gap-2.5">
                      {item.customizable ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setCustomizingItem(item)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--pine)] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[var(--ink)] transition-colors cursor-pointer"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            <span>Customize</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => addToCart(item)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--pine)] hover:bg-[var(--pine-hover)] text-white px-4 py-2.5 text-xs sm:text-sm font-medium transition-transform active:scale-95 cursor-pointer"
                          >
                            <Plus className="h-4 w-4" />
                            <span>Add</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--pine)] hover:bg-[var(--pine-hover)] text-white px-4 py-2.5 text-sm font-medium transition-transform active:scale-[0.98] cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Add to Order · ₱{item.price}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}
