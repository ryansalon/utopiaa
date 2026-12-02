"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { Sun, Sunset, ShoppingBag, Sparkles, Menu, X } from "lucide-react";
import { CAFE_INFO } from "@/data/cafe";
import { useCafe } from "@/context/CafeContext";

const NAV_LINKS = [
  { href: "#experience", label: "Cliffside" },
  { href: "#menu", label: "Menu" },
  { href: "#reviews", label: "Reviews" },
  { href: "#visit", label: "Visit" },
];

export function Navbar() {
  const {
    timeMood,
    toggleTimeMood,
    cartCount,
    cartButtonRef,
    cartCatchCount,
    setIsCartOpen,
    setIsChatOpen,
    activeOrder,
  } = useCafe();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 34,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-white/94 backdrop-blur-md border-b border-[var(--border)]"
          : "bg-gradient-to-b from-[#0A1510]/70 to-transparent border-b border-white/12"
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10 h-16 flex items-center justify-between gap-4">
        {/* Architectural Wordmark */}
        <Link
          href="/"
          className={`flex items-center gap-3.5 transition-colors ${
            scrolled ? "text-[var(--ink)]" : "text-white"
          }`}
        >
          {CAFE_INFO.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={CAFE_INFO.logoUrl}
              alt={CAFE_INFO.name}
              className="h-8 w-auto object-contain"
            />
          ) : (
            <>
              <span className="font-display text-lg font-semibold tracking-[-0.04em] uppercase">
                Utopia
              </span>
              <span
                className={`hidden sm:inline-block h-3.5 w-px ${
                  scrolled ? "bg-[var(--border-strong)]" : "bg-white/30"
                }`}
                aria-hidden="true"
              />
              <span
                className={`hidden sm:inline-block font-mono text-[11px] uppercase tracking-[0.08em] ${
                  scrolled ? "text-[var(--ink-muted)]" : "text-white/70"
                }`}
              >
                Quiboro · Camiguin
              </span>
            </>
          )}
        </Link>

        {/* Minimal Desktop Navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-9">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`relative text-[13px] font-medium tracking-[-0.01em] py-1 transition-colors after:absolute after:left-0 after:bottom-0 after:h-px after:w-0 after:transition-all after:duration-200 hover:after:w-full ${
                scrolled
                  ? "text-[var(--ink-muted)] hover:text-[var(--ink)] after:bg-[var(--pine)]"
                  : "text-white/80 hover:text-white after:bg-white"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Sharp Architectural Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTimeMood}
            aria-label={`Switch light to ${timeMood === "sunset" ? "08:00 Morning" : "17:00 Sunset"}`}
            className={`hidden sm:inline-flex h-9 items-center gap-1.5 rounded-[4px] px-3 font-mono text-[11px] uppercase tracking-[0.04em] border transition-colors cursor-pointer ${
              scrolled
                ? "border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--pine)]"
                : "border-white/25 bg-black/25 text-white hover:border-white/60"
            }`}
          >
            {timeMood === "sunset" ? (
              <>
                <Sunset className="h-3.5 w-3.5 text-[#E8A44A]" />
                <span>17:00</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-[#E8A44A]" />
                <span>08:00</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            className={`hidden sm:inline-flex h-9 items-center gap-1.5 rounded-[4px] px-3.5 text-xs font-medium border transition-colors cursor-pointer ${
              scrolled
                ? "border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--pine)]"
                : "border-white/28 bg-black/25 text-white hover:border-white/60"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--calamansi)]" />
            <span>AI Barista</span>
          </button>

          {/* Basket Target Button (receives parabolic Fly-to-Cart!) */}
          <motion.button
            ref={cartButtonRef}
            key={`cart-catch-${cartCatchCount}`}
            type="button"
            onClick={() => setIsCartOpen(true)}
            animate={cartCatchCount > 0 ? { scale: [1, 1.09, 0.97, 1] } : { scale: 1 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className={`relative inline-flex h-9 items-center gap-2 rounded-[4px] px-3.5 sm:px-4 text-xs font-medium tracking-[-0.01em] transition-colors cursor-pointer ${
              scrolled
                ? "bg-[var(--pine)] hover:bg-[var(--pine-hover)] text-white"
                : "bg-white hover:bg-[var(--surface)] text-[var(--pine)]"
            }`}
          >
            {cartCatchCount > 0 && (
              <motion.span
                key={`ring-${cartCatchCount}`}
                initial={{ scale: 0.96, opacity: 0.75 }}
                animate={{ scale: 1.35, opacity: 0 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute inset-0 rounded-[4px] ring-2 ring-[var(--matcha)]"
              />
            )}
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Order</span>
            <AnimatePresence mode="popLayout">
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ y: -6, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 6, opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="font-mono text-[11px] font-semibold tabular-nums"
                >
                  [{cartCount}]
                </motion.span>
              )}
            </AnimatePresence>
            {activeOrder && cartCount === 0 && (
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--matcha)]" title="Active order in progress" />
            )}
          </motion.button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className={`md:hidden inline-flex h-9 w-9 items-center justify-center rounded-[4px] border transition-colors cursor-pointer ${
              scrolled
                ? "border-[var(--border)] bg-white text-[var(--ink)]"
                : "border-white/30 bg-black/25 text-white"
            }`}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Hairline scroll progress bar */}
      <motion.div
        style={{ scaleX: smoothProgress, opacity: scrolled ? 1 : 0 }}
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] origin-left bg-[var(--matcha)] transition-opacity duration-300"
      />

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden bg-white border-b border-[var(--border)] px-6 py-5"
          >
            <nav className="flex flex-col divide-y divide-[var(--border)]">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-base font-medium text-[var(--ink)]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="pt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  toggleTimeMood();
                  setMobileOpen(false);
                }}
                className="btn-outline px-3 text-xs font-mono"
              >
                {timeMood === "sunset" ? "Switch 08:00" : "Switch 17:00"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setIsChatOpen(true);
                }}
                className="btn-pine px-3 text-xs"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>AI Barista</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
