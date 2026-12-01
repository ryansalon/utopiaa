"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, MonitorSmartphone } from "lucide-react";
import { CAFE_INFO } from "@/data/cafe";

export function Footer() {
  return (
    <footer className="bg-[var(--pine)] text-white py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/12">
          <div className="md:col-span-5">
            <span className="font-display text-3xl font-semibold tracking-[-0.03em]">{CAFE_INFO.name}</span>
            <p className="mt-3 text-sm text-white/75 max-w-sm leading-relaxed">
              {CAFE_INFO.tagline} Brgy. Quiboro, Mambajao, Camiguin — perched near the Mt. Hibok-Hibok Volcano Observatory.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="font-semibold text-white">Explore</p>
            <div className="flex flex-col gap-2 text-white/75">
              <a href="#experience" className="hover:text-white transition-colors">The Cliffside</a>
              <a href="#menu" className="hover:text-white transition-colors">Menu &amp; Ordering</a>
              <a href="#reviews" className="hover:text-white transition-colors">Google Reviews (4.5★)</a>
              <a href="#visit" className="hover:text-white transition-colors">Directions &amp; Hours</a>
            </div>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm">
            <p className="font-semibold text-white">Connect &amp; Demo</p>
            <div className="flex flex-wrap gap-3 text-white/75">
              <a
                href={CAFE_INFO.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                <span>Facebook</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={CAFE_INFO.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                <span>Instagram</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={CAFE_INFO.socials.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                <span>TikTok</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="pt-3">
              <Link
                href="/kitchen"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 hover:border-[#F0AC4A] bg-white/6 hover:bg-white/12 px-4 py-2 text-xs font-medium text-white transition-colors"
              >
                <MonitorSmartphone className="h-3.5 w-3.5 text-[#F0AC4A]" />
                <span>Open Barista Live Kitchen View</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/60">
          <p>© {new Date().getFullYear()} {CAFE_INFO.name} · Brgy. Quiboro, Mambajao, Camiguin.</p>
          <p>Interactive web experience &amp; ordering prototype — ready for official photo &amp; PayMongo integration.</p>
        </div>
      </div>
    </footer>
  );
}
