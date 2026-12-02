"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { CAFE_INFO } from "@/data/cafe";

export function CliffsideStory() {
  const [selectedWindow, setSelectedWindow] = useState<"morning" | "midday" | "sunset">("sunset");

  return (
    <section id="experience" className="bg-white border-b border-[var(--border)]">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 7 Columns: Sharp Edge-to-Edge Gallery Photography */}
          <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-[var(--border)] p-5 sm:p-10">
            <div className="relative overflow-hidden bg-[var(--surface)] aspect-[4/3] rounded-[4px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/cafe-interior.jpg"
                alt="Open-air timber interior of Utopia Café looking across highland trees toward the Bohol Sea"
                className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.03]"
              />
            </div>
            <div className="mt-4 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
              <span>Brgy. Quiboro · Near Mt. Hibok-Hibok Observatory</span>
              <a
                href={CAFE_INFO.location.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--ink)] hover:text-[var(--matcha)] transition-colors"
              >
                <span>Map 6PG5+W5W</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Right 5 Columns: Architectural Narrative & Interactive Time Index */}
          <div className="lg:col-span-5 p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-medium tracking-[-0.04em] leading-[1.05] text-[var(--ink)]">
                Where the volcano ridge meets the Bohol Sea.
              </h2>
              <p className="mt-5 text-[15px] sm:text-base leading-[1.65] text-[var(--ink-muted)] max-w-[46ch]">
                Perched ten minutes uphill from Mambajao proper, our open-air timber deck looks straight across the water toward White Island. Plan your ride around the light.
              </p>
            </div>

            {/* Crisp 1px Hairline Accordion Index (Zero clunky tabs or rounded boxes) */}
            <div className="mt-10 border-t border-[var(--border)] divide-y divide-[var(--border)]">
              {CAFE_INFO.visitingWindows.map((slot) => {
                const isOpen = slot.id === selectedWindow;
                return (
                  <div key={slot.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedWindow(slot.id)}
                      aria-expanded={isOpen}
                      className="w-full py-4 flex items-center justify-between gap-4 text-left group cursor-pointer"
                    >
                      <div className="flex items-baseline gap-4">
                        <span
                          className={`font-mono text-xs tabular-nums transition-colors ${
                            isOpen ? "text-[var(--matcha)] font-semibold" : "text-[var(--ink-muted)]"
                          }`}
                        >
                          {slot.window.split(" – ")[0]}
                        </span>
                        <span
                          className={`font-display text-base sm:text-lg font-medium tracking-[-0.02em] transition-colors ${
                            isOpen ? "text-[var(--ink)]" : "text-[var(--ink-muted)] group-hover:text-[var(--ink)]"
                          }`}
                        >
                          {slot.title}
                        </span>
                      </div>
                      <span className="font-mono text-xs text-[var(--ink-muted)]">
                        {isOpen ? "—" : "+"}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="pb-5 pl-0 sm:pl-[4.75rem] space-y-2.5">
                            <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                              {slot.weatherNote}
                            </p>
                            <p className="font-mono text-xs text-[var(--ink)]">
                              <span className="text-[var(--matcha)]">PAIRING — </span>
                              {slot.pairingHint}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
