"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Compass, Sun, CloudSun, Sunset, ArrowUpRight } from "lucide-react";
import { CAFE_INFO } from "@/data/cafe";

export function CliffsideStory() {
  const [selectedWindow, setSelectedWindow] = useState<"morning" | "midday" | "sunset">("sunset");

  const activeWindow =
    CAFE_INFO.visitingWindows.find((w) => w.id === selectedWindow) ?? CAFE_INFO.visitingWindows[2];

  const getIcon = (id: "morning" | "midday" | "sunset") => {
    if (id === "morning") return <Sun className="h-4 w-4" />;
    if (id === "midday") return <CloudSun className="h-4 w-4" />;
    return <Sunset className="h-4 w-4" />;
  };

  return (
    <section id="experience" className="py-20 sm:py-28 bg-white border-b border-[var(--border)]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Editorial Photography */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl bg-[var(--surface)] aspect-[4/3]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/cafe-interior.jpg"
                alt="Open-air timber interior of Utopia Café looking across highland trees toward the Bohol Sea"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </div>
          </div>

          {/* Narrative & Interactive Timing Planner */}
          <div className="lg:col-span-6">
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.07] text-[var(--ink)]">
              Above Mambajao, where the volcano ridge meets the sea.
            </h2>

            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[var(--ink-muted)] max-w-xl">
              Just uphill from town proper near the Mt. Hibok-Hibok Volcano Observatory, our open-air timber deck frames an unobstructed panorama of White Island and the Bohol Sea. Guests ride up for specialty espresso, warm house-baked pastries, and Camiguin&apos;s golden hour.
            </p>

            {/* Interactive Best-Time Guide */}
            <div className="mt-8">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Best time to visit Utopia Café">
                {CAFE_INFO.visitingWindows.map((slot) => {
                  const isActive = slot.id === selectedWindow;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedWindow(slot.id)}
                      className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                        isActive
                          ? "border-[var(--pine)] text-white"
                          : "border-[var(--border)] bg-white text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--matcha)]"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="timing-tab-bg"
                          className="absolute inset-0 rounded-full bg-[var(--pine)]"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1.5">
                        {getIcon(slot.id)}
                        <span>{slot.window}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-[var(--ink)]">
                    {activeWindow.title}
                  </h3>
                  <span className="font-mono text-xs text-[var(--matcha)] font-medium">
                    {activeWindow.window}
                  </span>
                </div>
                <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[var(--ink-muted)]">
                  {activeWindow.weatherNote}
                </p>
                <p className="mt-3 pt-3 border-t border-[var(--border)] text-xs sm:text-sm text-[var(--ink)]">
                  <span className="font-semibold text-[var(--matcha)]">Barista pairing: </span>
                  {activeWindow.pairingHint}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-6 text-sm text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-2">
                <Compass className="h-4 w-4 text-[var(--matcha)]" />
                <span>10 min uphill from Mambajao</span>
              </span>
              <a
                href={CAFE_INFO.location.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[var(--pine)] hover:text-[var(--matcha)] hover:underline underline-offset-4 transition-colors"
              >
                <span>Open Google Maps ({CAFE_INFO.location.plusCode.split(",")[0]})</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
