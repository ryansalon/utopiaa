"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Quote, CheckCircle2 } from "lucide-react";
import { CAFE_INFO } from "@/data/cafe";
import { GOOGLE_RATING_BREAKDOWN, REVIEW_TOPICS, REVIEWS, ReviewTheme } from "@/data/reviews";

export function ReviewsSection() {
  const [activeTheme, setActiveTheme] = useState<ReviewTheme>("all");

  const filteredReviews =
    activeTheme === "all" ? REVIEWS : REVIEWS.filter((r) => r.theme === activeTheme);

  return (
    <section id="reviews" className="py-20 sm:py-28 bg-[var(--surface)] border-y border-[var(--border)]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Top Row: Heading + Real 4.5★ Google Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.07] text-[var(--ink)]">
              Loved by 409 Camiguin visitors and local regulars.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[var(--ink-muted)] max-w-xl leading-relaxed">
              Rated 4.5 out of 5 on Google Maps — praised most for our panoramic view of White Island, cool highland sunsets, and honest coffee &amp; pastries.
            </p>

            {/* Interactive Google Review Theme Filter Chips */}
            <div className="mt-7 flex flex-wrap gap-2">
              {REVIEW_TOPICS.map((topic) => {
                const isSelected = activeTheme === topic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setActiveTheme(topic.id)}
                    className={`relative rounded-full px-4 py-2 text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                      isSelected
                        ? "border-[var(--pine)] text-white"
                        : "border-[var(--border)] bg-white text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="review-filter-pill"
                        className="absolute inset-0 rounded-full bg-[var(--pine)]"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <span>{topic.label}</span>
                      {topic.mentions && (
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            isSelected ? "text-white/75" : "text-[var(--ink-muted)]"
                          }`}
                        >
                          {topic.mentions}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rating Summary Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white border border-[var(--border)] p-6">
              <div className="flex items-center gap-6">
                <div className="shrink-0">
                  <div className="font-display text-5xl font-bold tracking-[-0.03em] text-[var(--ink)] tabular-nums">
                    {CAFE_INFO.rating.score}
                  </div>
                  <div className="mt-1.5 flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`h-4 w-4 ${
                          n <= 4
                            ? "fill-[var(--calamansi)] text-[var(--calamansi)]"
                            : "fill-[var(--calamansi)]/45 text-[var(--calamansi)]"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-[var(--ink-muted)] tabular-nums">
                    {CAFE_INFO.rating.reviewCount} Google reviews
                  </p>
                </div>

                {/* Distribution Bars */}
                <div className="flex-1 space-y-2">
                  {GOOGLE_RATING_BREAKDOWN.map((row) => (
                    <div key={row.stars} className="flex items-center gap-2.5 text-xs">
                      <span className="w-3 font-mono text-[var(--ink-muted)] tabular-nums">{row.stars}</span>
                      <div className="h-2 flex-1 rounded-full bg-[var(--surface)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--matcha)]"
                          style={{ width: `${row.percent}%` }}
                        />
                      </div>
                      <span className="w-8 text-right font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                        {row.percent}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Review Cards Grid */}
        <motion.div layout className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout">
            {filteredReviews.map((review) => (
              <motion.article
                key={review.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.28 }}
                className="flex flex-col justify-between rounded-2xl bg-white border border-[var(--border)] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-3.5 w-3.5 ${
                            idx < review.rating
                              ? "fill-[var(--calamansi)] text-[var(--calamansi)]"
                              : "text-[var(--border)]"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-[var(--ink-muted)]">{review.dateLabel}</span>
                  </div>

                  <Quote className="mt-4 h-5 w-5 text-[var(--matcha)]/45" />
                  <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[var(--ink)]">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[var(--border)]/80 flex items-end justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink)] flex items-center gap-1.5">
                      <span>{review.author}</span>
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--matcha)]" />
                    </p>
                    <p className="text-xs text-[var(--ink-muted)]">{review.badge}</p>
                  </div>
                  <span className="text-[11px] font-mono text-[var(--ink-muted)] tabular-nums">
                    {review.visitContext}
                  </span>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
