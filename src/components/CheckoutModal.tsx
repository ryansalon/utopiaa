"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Smartphone,
  CreditCard,
  Banknote,
  CheckCircle2,
  Loader2,
  QrCode,
  ShieldCheck,
  Clock,
  Coffee,
  ExternalLink,
} from "lucide-react";
import { PaymentMethod, CafeOrder, useCafe } from "@/context/CafeContext";

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  name: string;
  detail: string;
  badge: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "gcash",
    name: "GCash",
    detail: "Instant QR or mobile verification",
    badge: "Popular",
    icon: <Smartphone className="h-4 w-4 text-[#007DFE]" />,
  },
  {
    id: "maya",
    name: "Maya",
    detail: "Maya wallet instant pay",
    badge: "Zero Fee",
    icon: <Smartphone className="h-4 w-4 text-[#00B14F]" />,
  },
  {
    id: "card",
    name: "Credit / Debit Card",
    detail: "Visa or Mastercard via PayMongo",
    badge: "Cards",
    icon: <CreditCard className="h-4 w-4 text-[var(--matcha)]" />,
  },
  {
    id: "cash",
    name: "Pay at Counter",
    detail: "Settle upon arrival at Utopia Café",
    badge: "Cash",
    icon: <Banknote className="h-4 w-4 text-[var(--calamansi)]" />,
  },
];

const STATUS_STEPS: { id: CafeOrder["status"]; label: string }[] = [
  { id: "received", label: "Received" },
  { id: "brewing", label: "Brewing" },
  { id: "ready", label: "Ready" },
];

export function CheckoutModal() {
  const {
    cart,
    cartSubtotal,
    fulfillment,
    sunsetSlot,
    tableNumber,
    deliveryAddress,
    isCheckoutOpen,
    setIsCheckoutOpen,
    placeOrder,
    activeOrder,
  } = useCafe();

  const [step, setStep] = useState<"details" | "processing" | "receipt">("details");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("gcash");
  const [cardLast4, setCardLast4] = useState("4242");
  const [error, setError] = useState<string | null>(null);

  const deliveryFee = fulfillment === "delivery" ? 45 : 0;
  const total = cartSubtotal + deliveryFee;

  useEffect(() => {
    if (isCheckoutOpen) {
      if (cart.length === 0 && activeOrder) {
        setStep("receipt");
      } else {
        setStep("details");
        setError(null);
      }
    }
  }, [isCheckoutOpen, cart.length, activeOrder]);

  if (!isCheckoutOpen) return null;

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError("Please enter your name for the barista call-out.");
      return;
    }
    if (customerPhone.trim().length < 7) {
      setError("Please enter a valid PH mobile number (e.g. 0917 123 4567).");
      return;
    }

    setError(null);
    setStep("processing");
    await new Promise((resolve) => setTimeout(resolve, 1300));

    placeOrder({
      customerName,
      customerPhone,
      paymentMethod,
      notes,
    });

    setStep("receipt");
  };

  const currentStatusIndex = activeOrder
    ? activeOrder.status === "completed"
      ? 2
      : STATUS_STEPS.findIndex((s) => s.id === activeOrder.status)
    : 0;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0A1510]/65 backdrop-blur-xs p-0 sm:p-4"
        onClick={() => setIsCheckoutOpen(false)}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Utopia Café Checkout"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-t-[8px] sm:rounded-[6px] bg-white border border-[var(--border)] shadow-[var(--shadow-float)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border)]">
            <div>
              <h2 className="font-display text-xl font-medium tracking-[-0.03em] text-[var(--ink)]">
                {step === "receipt" ? "Order Confirmed" : "Checkout"}
              </h2>
              <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--ink-muted)] mt-0.5">
                {fulfillment === "sunset-preorder"
                  ? `Sunset Pre-Order · ${sunsetSlot}`
                  : fulfillment === "pickup"
                  ? "Counter Pickup · Brgy. Quiboro"
                  : fulfillment === "dine-in"
                  ? `Table Dine-In · ${tableNumber || "Deck"}`
                  : `Mambajao Delivery · ${deliveryAddress || "Town Proper"}`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsCheckoutOpen(false)}
              aria-label="Close checkout"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--pine)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-6">
            {step === "details" && (
              <form onSubmit={handleSubmitPayment} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="checkout-name" className="block font-mono text-[11px] uppercase tracking-[0.05em] text-[var(--ink-muted)] mb-1.5">
                      Guest Name
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Marco Reyes"
                      className="w-full h-10 rounded-[4px] border border-[var(--border-strong)] bg-white px-3.5 text-sm text-[var(--ink)] focus:border-[var(--pine)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-phone" className="block font-mono text-[11px] uppercase tracking-[0.05em] text-[var(--ink-muted)] mb-1.5">
                      Mobile Number (PH)
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0917 000 0000"
                      className="w-full h-10 rounded-[4px] border border-[var(--border-strong)] bg-white px-3.5 text-sm text-[var(--ink)] font-mono focus:border-[var(--pine)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="checkout-notes" className="block font-mono text-[11px] uppercase tracking-[0.05em] text-[var(--ink-muted)] mb-1.5">
                    Arrival / Seating Note (Optional)
                  </label>
                  <input
                    id="checkout-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Hoping for a White Island sunset rail table"
                    className="w-full h-10 rounded-[4px] border border-[var(--border-strong)] bg-white px-3.5 text-sm text-[var(--ink)] focus:border-[var(--pine)] focus:outline-none"
                  />
                </div>

                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] mb-2.5">
                    Payment Method
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PAYMENT_OPTIONS.map((opt) => {
                      const active = paymentMethod === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPaymentMethod(opt.id)}
                          className={`rounded-[4px] border p-3.5 text-left transition-colors cursor-pointer ${
                            active
                              ? "border-[var(--pine)] bg-[var(--surface)] ring-1 ring-[var(--pine)]"
                              : "border-[var(--border)] bg-white hover:border-[var(--pine)]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink)]">
                              {opt.icon}
                              <span>{opt.name}</span>
                            </span>
                            <span className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                              {opt.badge}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[var(--ink-muted)]">{opt.detail}</p>
                        </button>
                      );
                    })}
                  </div>

                  {(paymentMethod === "gcash" || paymentMethod === "maya") && (
                    <div className="mt-3 rounded-[4px] border border-[var(--border)] bg-[var(--surface)] p-4 flex items-center gap-4">
                      <div className="h-14 w-14 rounded-[4px] bg-white border border-[var(--border)] flex items-center justify-center shrink-0">
                        <QrCode className="h-9 w-9 text-[var(--ink)]" />
                      </div>
                      <div className="text-xs space-y-1">
                        <p className="font-medium text-[var(--ink)]">
                          {paymentMethod === "gcash" ? "GCash Express" : "Maya QR"} · Utopia Café
                        </p>
                        <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                          0960 480 7823 · ₱{total}
                        </p>
                        <p className="text-[11px] text-[var(--matcha)]">
                          Interactive demo — confirms instantly &amp; syncs to /kitchen.
                        </p>
                      </div>
                    </div>
                  )}

                  {paymentMethod === "card" && (
                    <div className="mt-3 rounded-[4px] border border-[var(--border)] bg-[var(--surface)] p-4 grid grid-cols-2 gap-3">
                      <div className="col-span-2">
                        <label className="block font-mono text-[10px] uppercase text-[var(--ink-muted)] mb-1">
                          Card Number (Demo)
                        </label>
                        <input
                          type="text"
                          value={`4532 •••• •••• ${cardLast4}`}
                          onChange={(e) => setCardLast4(e.target.value.slice(-4))}
                          className="w-full h-9 rounded-[4px] border border-[var(--border)] bg-white px-3 font-mono text-xs text-[var(--ink)]"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] uppercase text-[var(--ink-muted)] mb-1">Expiry</label>
                        <input
                          type="text"
                          defaultValue="08 / 28"
                          className="w-full h-9 rounded-[4px] border border-[var(--border)] bg-white px-3 font-mono text-xs text-[var(--ink)]"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] uppercase text-[var(--ink-muted)] mb-1">CVC</label>
                        <input
                          type="text"
                          defaultValue="419"
                          className="w-full h-9 rounded-[4px] border border-[var(--border)] bg-white px-3 font-mono text-xs text-[var(--ink)]"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {error && (
                  <p role="alert" className="rounded-[4px] bg-[#FEF3F2] border border-[#FECDCA] px-4 py-2.5 text-xs font-medium text-[#B42318]">
                    {error}
                  </p>
                )}

                <div className="pt-4 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                    <ShieldCheck className="h-4 w-4 text-[var(--matcha)] shrink-0" />
                    <span>PayMongo-ready checkout</span>
                  </div>
                  <button
                    type="submit"
                    className="btn-pine px-7 h-11 text-sm tabular-nums"
                  >
                    <span>
                      {paymentMethod === "cash"
                        ? `Place Order · ₱${total}`
                        : `Pay ₱${total} via ${paymentMethod.toUpperCase()}`}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {step === "processing" && (
              <div className="py-16 text-center space-y-4">
                <Loader2 className="mx-auto h-9 w-9 animate-spin text-[var(--matcha)]" />
                <h3 className="font-display text-2xl font-medium tracking-[-0.03em] text-[var(--ink)]">
                  Sending to the Quiboro baristas...
                </h3>
                <p className="text-sm text-[var(--ink-muted)]">
                  Confirming {paymentMethod.toUpperCase()} payment and issuing your ticket.
                </p>
              </div>
            )}

            {step === "receipt" && activeOrder && (
              <div className="space-y-6">
                <div className="rounded-[4px] bg-[var(--pine)] text-white p-5 flex items-start justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase text-white/75">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#5ED39F]" />
                      <span>
                        {activeOrder.paymentStatus === "paid"
                          ? `${activeOrder.paymentMethod} Paid · ${activeOrder.paymentReference}`
                          : `Cash Counter · ${activeOrder.paymentReference}`}
                      </span>
                    </div>
                    <p className="mt-1.5 font-mono text-2xl font-medium tracking-tight">
                      #{activeOrder.id}
                    </p>
                    <p className="mt-1 text-xs text-white/75">
                      {activeOrder.customerName} · {activeOrder.fulfillmentDetail}
                    </p>
                  </div>
                  <span className="font-mono text-base font-medium tabular-nums">
                    ₱{activeOrder.total}
                  </span>
                </div>

                {/* Live Barista Status */}
                <div className="rounded-[4px] border border-[var(--border)] bg-white p-5">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[var(--matcha)]" />
                      <span>Live Status</span>
                    </span>
                    <span className="font-mono text-xs uppercase font-medium text-[var(--matcha)]">
                      {activeOrder.status === "completed" ? "Completed" : activeOrder.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {STATUS_STEPS.map((st, index) => {
                      const reached = index <= currentStatusIndex;
                      return (
                        <div key={st.id} className="space-y-2">
                          <div
                            className={`h-[3px] transition-colors duration-300 ${
                              reached ? "bg-[var(--matcha)]" : "bg-[var(--border)]"
                            }`}
                          />
                          <p
                            className={`font-mono text-[11px] uppercase ${
                              reached ? "text-[var(--ink)] font-medium" : "text-[var(--ink-muted)]"
                            }`}
                          >
                            {st.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Itemized Receipt */}
                <div className="rounded-[4px] border border-[var(--border)] bg-[var(--surface)] p-5 space-y-2.5 text-sm">
                  {activeOrder.items.map((it, idx) => (
                    <div key={`${it.id}-${idx}`} className="flex justify-between gap-3">
                      <div>
                        <span className="font-mono text-xs text-[var(--ink-muted)] mr-2">{it.quantity}×</span>
                        <span className="font-medium text-[var(--ink)]">{it.name}</span>
                        {it.summary && <p className="font-mono text-[11px] text-[var(--ink-muted)] ml-6">{it.summary}</p>}
                      </div>
                      <span className="font-mono text-sm tabular-nums text-[var(--ink)]">
                        ₱{it.unitPrice * it.quantity}
                      </span>
                    </div>
                  ))}
                  {activeOrder.deliveryFee > 0 && (
                    <div className="flex justify-between text-xs text-[var(--ink-muted)] pt-2 border-t border-[var(--border)]">
                      <span>Mambajao Delivery Fee</span>
                      <span className="font-mono">₱{activeOrder.deliveryFee}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-medium text-[var(--ink)] pt-2.5 border-t border-[var(--border)]">
                    <span>Total</span>
                    <span className="font-mono tabular-nums">₱{activeOrder.total}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                  <Link
                    href="/kitchen"
                    target="_blank"
                    className="w-full sm:w-auto btn-outline h-10 min-h-0 px-4 text-xs"
                  >
                    <Coffee className="h-3.5 w-3.5" />
                    <span>Open Barista Board (/kitchen)</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setIsCheckoutOpen(false)}
                    className="w-full sm:w-auto btn-pine h-10 min-h-0 px-6 text-sm"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
