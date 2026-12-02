"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, MonitorSmartphone } from "lucide-react";
import { CAFE_INFO } from "@/data/cafe";

export function Footer() {
  return (
    <footer className="bg-white text-[var(--ink)] py-14">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[var(--border)]">
          <div className="md:col-span-5">
            <span className="font-display text-2xl font-semibold tracking-[-0.04em] uppercase">
              {CAFE_INFO.name}
            </span>
            <p className="mt-3 text-sm text-[var(--ink-muted)] max-w-sm leading-relaxed">
              {CAFE_INFO.tagline} Brgy. Quiboro, Mambajao, Camiguin.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
              Index
            </p>
            <div className="flex flex-col gap-2 text-[var(--ink)]">
              <a href="#experience" className="hover:text-[var(--matcha)] transition-colors">Cliffside</a>
              <a href="#menu" className="hover:text-[var(--matcha)] transition-colors">Menu &amp; Ordering</a>
              <a href="#reviews" className="hover:text-[var(--matcha)] transition-colors">Reviews (4.5★)</a>
              <a href="#visit" className="hover:text-[var(--matcha)] transition-colors">Visit &amp; Hours</a>
            </div>
          </div>

          <div className="md:col-span-4 space-y-3 text-sm">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
              Social &amp; Barista View
            </p>
            <div className="flex flex-wrap gap-4 text-[var(--ink)]">
              <a
                href={CAFE_INFO.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[var(--matcha)] transition-colors"
              >
                <span>Facebook</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={CAFE_INFO.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[var(--matcha)] transition-colors"
              >
                <span>Instagram</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={CAFE_INFO.socials.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[var(--matcha)] transition-colors"
              >
                <span>TikTok</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="pt-2">
              <Link
                href="/kitchen"
                className="btn-outline h-9 min-h-0 px-4 text-xs"
              >
                <MonitorSmartphone className="h-3.5 w-3.5 text-[var(--matcha)]" />
                <span>Barista Live Kitchen Board (/kitchen)</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[11px] text-[var(--ink-muted)]">
          <p>© {new Date().getFullYear()} UTOPIA CAFÉ · BRGY. QUIBORO, MAMBAJAO, CAMIGUIN</p>
          <p>6PG5+W5W · 08:00–20:00</p>
        </div>
      </div>
    </footer>
  );
}
