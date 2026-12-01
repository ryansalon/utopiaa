"use client";

import React from "react";
import { MapPin, Phone, Clock, Navigation, Bike, Compass, ArrowUpRight } from "lucide-react";
import { CAFE_INFO } from "@/data/cafe";

export function VisitSection() {
  return (
    <section id="visit" className="py-20 sm:py-28 bg-white">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Location Details & Primary Map Action */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.07] text-[var(--ink)]">
              Find us on the Quiboro cliffside.
            </h2>
            <p className="mt-4 text-base text-[var(--ink-muted)] leading-relaxed">
              Just above Mambajao town proper along the Mt. Hibok-Hibok Volcano Observatory road. Easy scooter parking out front and breezy deck tables overlooking White Island.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3.5">
                <MapPin className="h-5 w-5 text-[var(--matcha)] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[var(--ink)]">
                    {CAFE_INFO.location.barangay}, {CAFE_INFO.location.municipality}, {CAFE_INFO.location.province}
                  </p>
                  <p className="text-sm text-[var(--ink-muted)]">{CAFE_INFO.location.landmark}</p>
                  <p className="font-mono text-xs text-[var(--ink-muted)] mt-0.5">
                    Plus Code: {CAFE_INFO.location.plusCode}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="h-5 w-5 text-[var(--matcha)] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[var(--ink)]">Open {CAFE_INFO.hours.summary}</p>
                  <p className="text-sm text-[var(--ink-muted)]">
                    Peak sunset window: {CAFE_INFO.hours.sunsetWindow}
                  </p>
                  <p className="text-xs text-[var(--ink-muted)] mt-1">{CAFE_INFO.hours.note}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="h-5 w-5 text-[var(--matcha)] shrink-0 mt-0.5" />
                <div>
                  <a
                    href={CAFE_INFO.contact.phoneHref}
                    className="text-sm font-semibold text-[var(--ink)] hover:text-[var(--matcha)] transition-colors tabular-nums"
                  >
                    {CAFE_INFO.contact.phoneDisplay}
                  </a>
                  <p className="text-xs text-[var(--ink-muted)]">Call or text for group sunset tables</p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={CAFE_INFO.location.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--pine)] hover:bg-[var(--pine-hover)] text-white px-6 py-3 text-sm font-semibold transition-colors"
              >
                <Navigation className="h-4 w-4" />
                <span>Get Directions in Google Maps</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Right: Practical Island Rider Guide */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border)]">
                <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[var(--ink)]">
                  Getting up the hill
                </h3>
                <span className="font-mono text-xs text-[var(--ink-muted)]">
                  Mambajao · Camiguin
                </span>
              </div>

              <div className="mt-5 divide-y divide-[var(--border)]">
                {CAFE_INFO.gettingHere.map((route, idx) => (
                  <div key={route.id} className="py-5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white border border-[var(--border)] text-[var(--matcha)]">
                        {idx === 0 ? (
                          <Bike className="h-4 w-4" />
                        ) : idx === 1 ? (
                          <Navigation className="h-4 w-4" />
                        ) : (
                          <Compass className="h-4 w-4" />
                        )}
                      </span>
                      <div>
                        <h4 className="text-base font-semibold text-[var(--ink)]">{route.title}</h4>
                        <p className="mt-1 text-sm text-[var(--ink-muted)] leading-relaxed max-w-lg">
                          {route.detail}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 self-start rounded-full bg-white border border-[var(--border)] px-3 py-1 font-mono text-xs text-[var(--ink)] tabular-nums">
                      {route.estimate}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
