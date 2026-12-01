"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Sunset, ShoppingBag, Sparkles, Menu, X } from "lucide-react";
import { CAFE_INFO } from "@/data/cafe";
import { useCafe } from "@/context/CafeContext";

const NAV_LINKS = [
  { href: "#experience", label: "The Cliffside" },
  { href: "#menu", label: "Menu" },
  { href: "#reviews", label: "Reviews" },
  { href: "#visit", label: "Visit" },
];

export function Navbar() {
  const { timeMood, toggleTimeMood, cartCount, setIsCartOpen, setIsChatOpen, activeOrder } = useCafe();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md border-b border-[var(--border)] py-3"
          : "bg-gradient-to-b from-[#0A1914]/75 via-[#0A1914]/30 to-transparent py-5"
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 flex items-center justify-between gap-4">
        {/* Brand Logo Slot */}
        <Link
          href="/"
          className={`flex items-center gap-2.5 group transition-colors ${
            scrolled ? "text-[var(--ink)]" : "text-white"
          }`}
        >
          {CAFE_INFO.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={CAFE_INFO.logoUrl}
              alt={CAFE_INFO.name}
              className="h-9 w-auto object-contain"
            />
          ) : (
            <span className="flex items-center gap-2.5">
              <span
                className={`h-8 w-8 rounded-full border flex items-center justify-center font-display text-sm font-bold tracking-tight transition-colors ${
                  scrolled
                    ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                    : "border-white/60 bg-[#0A1914]/45 text-white"
                }`}
              >
                U
              </span>
              <span className="font-display text-xl sm:text-[1.35rem] font-semibold tracking-[-0.025em]">
                {CAFE_INFO.name}
              </span>
            </span>
          )}
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`text-sm font-medium transition-colors underline-offset-4 hover:underline ${
                scrolled
                  ? "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  : "text-white/85 hover:text-white"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Morning / Golden Hour Switcher */}
          <button
            type="button"
            onClick={toggleTimeMood}
            aria-label={`Switch atmosphere to ${timeMood === "sunset" ? "Morning" : "5 PM Sunset"}`}
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
              scrolled
                ? "border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--matcha)]"
                : "border-white/30 bg-[#0A1914]/45 text-white hover:bg-[#0A1914]/65"
            }`}
          >
            {timeMood === "sunset" ? (
              <>
                <Sunset className="h-3.5 w-3.5 text-[#F0AC4A]" />
                <span>5 PM Sunset</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-[#F0AC4A]" />
                <span>8 AM Morning</span>
              </>
            )}
          </button>

          {/* AI Barista Trigger */}
          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
              scrolled
                ? "border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--matcha)]"
                : "border-white/35 bg-[#0A1914]/45 text-white hover:bg-[#0A1914]/65"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--calamansi)]" />
            <span>Ask AI Barista</span>
          </button>

          {/* Cart Button */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative inline-flex items-center gap-2 rounded-full bg-[var(--pine)] hover:bg-[var(--pine-hover)] text-white px-4 py-2 text-xs sm:text-sm font-medium transition-transform active:scale-[0.98] cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Order</span>
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--calamansi)] px-1.5 font-mono text-[11px] font-semibold text-[#102820] tabular-nums"
              >
                {cartCount}
              </motion.span>
            )}
            {activeOrder && cartCount === 0 && (
              <span className="h-2 w-2 rounded-full bg-[var(--calamansi)]" title="Active order in progress" />
            )}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className={`md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors cursor-pointer ${
              scrolled
                ? "border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]"
                : "border-white/30 bg-[#0A1914]/45 text-white"
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="md:hidden bg-white border-b border-[var(--border)] px-6 pt-4 pb-6 mt-3"
          >
            <nav className="flex flex-col gap-3">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-2 text-base font-medium text-[var(--ink)] border-b border-[var(--border)]/60"
                >
                  {item.label}
                </a>
              ))}
              <div className="pt-2 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    toggleTimeMood();
                    setMobileOpen(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink)]"
                >
                  {timeMood === "sunset" ? <Sunset className="h-4 w-4 text-[var(--calamansi)]" /> : <Sun className="h-4 w-4 text-[var(--calamansi)]" />}
                  <span>{timeMood === "sunset" ? "Switch to 8 AM Morning" : "Switch to 5 PM Sunset"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setIsChatOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--matcha)] text-white px-4 py-2.5 text-sm font-medium"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Ask AI Barista</span>
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
