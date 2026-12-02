"use client";

import React from "react";
import { ArrowUpRight, Navigation } from "lucide-react";
import { CAFE_INFO } from "@/data/cafe";

export function VisitSection() {
  return (
    <section id="visit" className="bg-white border-b border-[var(--border)]">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 5 Columns: Coordinates & Hours */}
          <div className="lg:col-span-5 px-5 sm:px-10 py-16 sm:py-24 border-b lg:border-b-0 lg:border-r border-[var(--border)] flex flex-col justify-between">
            <div>
              <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.04em] leading-[1.03] text-[var(--ink)]">
                Visit Quiboro.
              </h2>
              <p className="mt-4 text-base text-[var(--ink-muted)] leading-relaxed max-w-[42ch]">
                Perched above Mambajao along the Mt. Hibok-Hibok Volcano Observatory road, with scooter and car parking beside the deck.
              </p>

              <dl className="mt-10 border-t border-[var(--border)] divide-y divide-[var(--border)] text-sm">
                <div className="py-4 flex justify-between gap-6">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] pt-0.5">
                    Address
                  </dt>
                  <dd className="text-right text-[var(--ink)] font-medium">
                    {CAFE_INFO.location.barangay}, {CAFE_INFO.location.municipality}, Camiguin
                    <div className="font-mono text-xs text-[var(--ink-muted)] font-normal mt-0.5">
                      {CAFE_INFO.location.plusCode}
                    </div>
                  </dd>
                </div>

                <div className="py-4 flex justify-between gap-6">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] pt-0.5">
                    Hours
                  </dt>
                  <dd className="text-right text-[var(--ink)] font-mono tabular-nums">
                    {CAFE_INFO.hours.summary}
                    <div className="font-sans text-xs text-[var(--ink-muted)] mt-0.5">
                      Sunset window: {CAFE_INFO.hours.sunsetWindow}
                    </div>
                  </dd>
                </div>

                <div className="py-4 flex justify-between gap-6">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] pt-0.5">
                    Contact
                  </dt>
                  <dd className="text-right">
                    <a
                      href={CAFE_INFO.contact.phoneHref}
                      className="font-mono text-[var(--ink)] hover:text-[var(--matcha)] transition-colors tabular-nums"
                    >
                      {CAFE_INFO.contact.phoneDisplay}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-10">
              <a
                href={CAFE_INFO.location.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group btn-pine px-6 text-sm"
              >
                <Navigation className="h-4 w-4" />
                <span>Open in Google Maps</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </div>

          {/* Right 7 Columns: Architectural Rider & Route Table */}
          <div className="lg:col-span-7 px-5 sm:px-10 py-16 sm:py-24 bg-[var(--surface)]/55">
            <div className="flex items-baseline justify-between gap-4 pb-6 border-b border-[var(--border)]">
              <h3 className="font-display text-2xl font-medium tracking-[-0.03em] text-[var(--ink)]">
                Getting up the hill
              </h3>
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                Mambajao · Camiguin
              </span>
            </div>

            <div className="divide-y divide-[var(--border)]">
              {CAFE_INFO.gettingHere.map((route) => (
                <div
                  key={route.id}
                  className="py-7 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="max-w-lg">
                    <h4 className="font-display text-lg font-medium tracking-[-0.02em] text-[var(--ink)]">
                      {route.title}
                    </h4>
                    <p className="mt-2 text-sm text-[var(--ink-muted)] leading-relaxed">
                      {route.detail}
                    </p>
                  </div>
                  <span className="shrink-0 self-start font-mono text-xs text-[var(--ink)] bg-white border border-[var(--border)] rounded-[3px] px-3 py-1.5 tabular-nums">
                    {route.estimate}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
