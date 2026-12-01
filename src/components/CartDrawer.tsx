"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, Trash2, Sunset, ShoppingBag, Utensils, Bike, ArrowRight, CheckCircle2 } from "lucide-react";
import { FulfillmentType, useCafe } from "@/context/CafeContext";

const FULFILLMENT_OPTIONS: {
  id: FulfillmentType;
  label: string;
  sub: string;
  icon: React.ReactNode;
}[] = [
  { id: "sunset-preorder", label: "Sunset Pre-Order", sub: "Ready on arrival", icon: <Sunset className="h-4 w-4" /> },
  { id: "pickup", label: "Counter Pickup", sub: "~15 min prep", icon: <ShoppingBag className="h-4 w-4" /> },
  { id: "dine-in", label: "Table Dine-In", sub: "Served to deck", icon: <Utensils className="h-4 w-4" /> },
  { id: "delivery", label: "Mambajao Delivery", sub: "+₱45 flat fee", icon: <Bike className="h-4 w-4" /> },
];

const SUNSET_SLOTS = ["4:00 PM", "4:30 PM", "5:00 PM", "5:30 PM"];

export function CartDrawer() {
  const {
    cart,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    setIsCheckoutOpen,
    updateQuantity,
    removeFromCart,
    fulfillment,
    setFulfillment,
    sunsetSlot,
    setSunsetSlot,
    tableNumber,
    setTableNumber,
    deliveryAddress,
    setDeliveryAddress,
    activeOrder,
  } = useCafe();

  const deliveryFee = fulfillment === "delivery" ? 45 : 0;
  const total = cartSubtotal + deliveryFee;

  const handleCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-0 bg-[#0A1914]/55 backdrop-blur-xs"
          />

          {/* Slide-Over Panel */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Your Order Cart"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-white border-l border-[var(--border)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border)]">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[var(--ink)]">
                  Your Order
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">Utopia Café · Brgy. Quiboro, Mambajao</p>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close order drawer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--border)]/50 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Active Order Tracker Shortcut */}
            {activeOrder && (
              <div className="mx-6 mt-4 rounded-xl border border-[var(--matcha)]/30 bg-[var(--matcha-soft)] p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="h-4 w-4 text-[var(--matcha)] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--ink)] truncate">
                      Order {activeOrder.id} ·{" "}
                      <span className="capitalize text-[var(--matcha)]">{activeOrder.status}</span>
                    </p>
                    <p className="text-[11px] text-[var(--ink-muted)] truncate">{activeOrder.fulfillmentDetail}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsCheckoutOpen(true);
                  }}
                  className="shrink-0 text-xs font-semibold text-[var(--pine)] underline underline-offset-2 cursor-pointer"
                >
                  Track
                </button>
              </div>
            )}

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {cart.length === 0 ? (
                <div className="py-16 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--ink-muted)]">
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                  <p className="mt-4 font-display text-xl font-semibold text-[var(--ink)]">Your tray is empty</p>
                  <p className="mt-1.5 text-sm text-[var(--ink-muted)] max-w-xs mx-auto">
                    Pick a cliffside espresso, toasted banana bread, or ask our AI Barista for a pairing.
                  </p>
                  <a
                    href="#menu"
                    onClick={() => setIsCartOpen(false)}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--pine)] text-white px-5 py-2.5 text-sm font-semibold"
                  >
                    <span>Browse the Menu</span>
                  </a>
                </div>
              ) : (
                <>
                  {/* Fulfillment Selector */}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2.5">
                      How would you like it?
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {FULFILLMENT_OPTIONS.map((opt) => {
                        const selected = fulfillment === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setFulfillment(opt.id)}
                            className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                              selected
                                ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                                : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--pine)]"
                            }`}
                          >
                            <div className="flex items-center gap-1.5 text-xs font-semibold">
                              {opt.icon}
                              <span>{opt.label}</span>
                            </div>
                            <p className={`mt-1 text-[11px] ${selected ? "text-white/75" : "text-[var(--ink-muted)]"}`}>
                              {opt.sub}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {/* Conditional Fulfillment Details */}
                    {fulfillment === "sunset-preorder" && (
                      <div className="mt-3 rounded-xl bg-[var(--surface)] p-3">
                        <p className="text-xs font-medium text-[var(--ink)] mb-2">Pick your sunset arrival slot</p>
                        <div className="grid grid-cols-4 gap-1.5">
                          {SUNSET_SLOTS.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setSunsetSlot(slot)}
                              className={`rounded-lg py-1.5 text-xs font-mono font-medium transition-colors cursor-pointer ${
                                sunsetSlot === slot
                                  ? "bg-[var(--matcha)] text-white"
                                  : "bg-white text-[var(--ink)] border border-[var(--border)]"
                              }`}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {fulfillment === "dine-in" && (
                      <div className="mt-3">
                        <label htmlFor="cart-table" className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                          Table or Deck Section
                        </label>
                        <input
                          id="cart-table"
                          type="text"
                          value={tableNumber}
                          onChange={(e) => setTableNumber(e.target.value)}
                          placeholder="e.g., Cliffside Rail Table 2"
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm text-[var(--ink)]"
                        />
                      </div>
                    )}

                    {fulfillment === "delivery" && (
                      <div className="mt-3">
                        <label htmlFor="cart-address" className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                          Mambajao Barangay / Resort Landmark
                        </label>
                        <input
                          id="cart-address"
                          type="text"
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="e.g., Brgy. Agoho, near Yumbing Pier"
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm text-[var(--ink)]"
                        />
                      </div>
                    )}
                  </div>

                  {/* Line Items */}
                  <div className="space-y-3">
                    {cart.map((entry) => (
                      <div
                        key={entry.cartKey}
                        className="flex gap-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/65 p-3.5"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={entry.item.image}
                          alt={entry.item.name}
                          className="h-16 w-16 rounded-lg object-cover shrink-0 bg-[var(--surface)]"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold text-[var(--ink)] leading-snug">
                              {entry.item.name}
                            </p>
                            <button
                              type="button"
                              onClick={() => removeFromCart(entry.cartKey)}
                              aria-label={`Remove ${entry.item.name}`}
                              className="text-[var(--ink-muted)] hover:text-[#B42318] p-0.5 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          {entry.summary && (
                            <p className="mt-0.5 text-xs text-[var(--ink-muted)] leading-snug">
                              {entry.summary}
                            </p>
                          )}
                          <div className="mt-2.5 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-full border border-[var(--border)] bg-white">
                              <button
                                type="button"
                                onClick={() => updateQuantity(entry.cartKey, -1)}
                                aria-label="Decrease quantity"
                                className="h-7 w-7 flex items-center justify-center text-[var(--ink)] cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-6 text-center font-mono text-xs font-semibold tabular-nums">
                                {entry.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(entry.cartKey, 1)}
                                aria-label="Increase quantity"
                                className="h-7 w-7 flex items-center justify-center text-[var(--ink)] cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="font-mono text-sm font-semibold text-[var(--ink)] tabular-nums">
                              ₱{entry.unitPrice * entry.quantity}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Footer Totals & Checkout CTA */}
            {cart.length > 0 && (
              <div className="border-t border-[var(--border)] bg-[var(--surface)] px-6 py-5 space-y-3">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[var(--ink-muted)]">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">₱{cartSubtotal}</span>
                  </div>
                  {deliveryFee > 0 && (
                    <div className="flex justify-between text-[var(--ink-muted)]">
                      <span>Mambajao Rider Fee</span>
                      <span className="font-mono tabular-nums">₱{deliveryFee}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-semibold text-[var(--ink)] pt-2 border-t border-[var(--border)]">
                    <span>Total</span>
                    <span className="font-mono tabular-nums">₱{total}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[var(--matcha)] hover:bg-[var(--matcha-hover)] text-white py-3.5 px-5 text-sm font-semibold transition-transform active:scale-[0.98] cursor-pointer"
                >
                  <span>Proceed to Payment · ₱{total}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
