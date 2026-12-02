"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star } from "lucide-react";
import { CAFE_INFO } from "@/data/cafe";
import { GOOGLE_RATING_BREAKDOWN, REVIEW_TOPICS, REVIEWS, ReviewTheme } from "@/data/reviews";

export function ReviewsSection() {
  const [activeTheme, setActiveTheme] = useState<ReviewTheme>("all");

  const filteredReviews =
    activeTheme === "all" ? REVIEWS : REVIEWS.filter((r) => r.theme === activeTheme);

  return (
    <section id="reviews" className="bg-[#0E1A15] text-white border-b border-white/12">
      <div className="mx-auto max-w-[1440px]">
        {/* Top Monumental Score Band */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-white/12">
          <div className="lg:col-span-7 px-5 sm:px-10 py-16 sm:py-20 border-b lg:border-b-0 lg:border-r border-white/12">
            <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-[-0.04em] leading-[1.03] text-white max-w-2xl">
              Rated 4.5 across 409 Camiguin visitors.
            </h2>
            <p className="mt-4 text-base text-white/65 max-w-[50ch] leading-relaxed">
              Verified Google reviews praising our unobstructed sightline to White Island, golden-hour breeze, and house-roasted espresso.
            </p>

            {/* Minimal Underline Topic Filters */}
            <div className="mt-10 flex flex-wrap gap-6">
              {REVIEW_TOPICS.map((topic) => {
                const isSelected = activeTheme === topic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setActiveTheme(topic.id)}
                    className={`relative pb-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      isSelected ? "text-white" : "text-white/55 hover:text-white/85"
                    }`}
                  >
                    <span className="inline-flex items-baseline gap-2">
                      <span>{topic.label}</span>
                      {topic.mentions && (
                        <span className="font-mono text-[11px] text-white/45 tabular-nums">
                          {topic.mentions}
                        </span>
                      )}
                    </span>
                    {isSelected && (
                      <motion.span
                        layoutId="review-underline"
                        className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-white"
                        transition={{ type: "spring", stiffness: 460, damping: 36 }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Architectural Rating Breakdown */}
          <div className="lg:col-span-5 px-5 sm:px-10 py-12 sm:py-16 flex flex-col justify-center">
            <div className="flex items-end gap-8">
              <div>
                <div className="font-display text-6xl sm:text-7xl font-medium tracking-[-0.05em] leading-none tabular-nums">
                  {CAFE_INFO.rating.score}
                </div>
                <div className="mt-3 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`h-3.5 w-3.5 ${
                        n <= 4
                          ? "fill-[#E8A44A] text-[#E8A44A]"
                          : "fill-[#E8A44A]/45 text-[#E8A44A]"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.06em] text-white/55 tabular-nums">
                  {CAFE_INFO.rating.reviewCount} Google Reviews
                </p>
              </div>

              <div className="flex-1 space-y-2.5">
                {GOOGLE_RATING_BREAKDOWN.map((row) => (
                  <div key={row.stars} className="flex items-center gap-3 text-xs">
                    <span className="w-3 font-mono text-white/55 tabular-nums">{row.stars}</span>
                    <div className="h-[3px] flex-1 bg-white/12 overflow-hidden">
                      <div
                        className="h-full bg-white"
                        style={{ width: `${row.percent}%` }}
                      />
                    </div>
                    <span className="w-8 text-right font-mono text-[11px] text-white/55 tabular-nums">
                      {row.percent}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Hairline 2-Column Editorial Review Ledger (Zero boxy white cards) */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 border-b border-white/12">
          <AnimatePresence mode="popLayout">
            {filteredReviews.map((review, index) => (
              <motion.article
                key={review.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className={`px-5 sm:px-10 py-10 flex flex-col justify-between border-b border-white/12 ${
                  index % 2 === 0 ? "md:border-r md:border-white/12" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4 font-mono text-[11px] text-white/50">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-3 w-3 ${
                            idx < review.rating ? "fill-[#E8A44A] text-[#E8A44A]" : "text-white/20"
                          }`}
                        />
                      ))}
                    </div>
                    <span>{review.dateLabel}</span>
                  </div>

                  <p className="mt-6 font-display text-lg sm:text-[1.22rem] font-normal leading-[1.55] tracking-[-0.015em] text-white/92">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-white/10 flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="text-sm font-medium text-white">{review.author}</span>
                    <span className="mx-2 text-white/25">/</span>
                    <span className="text-xs text-white/55">{review.badge}</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#5ED39F] tabular-nums">
                    {review.recommendedItem}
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
