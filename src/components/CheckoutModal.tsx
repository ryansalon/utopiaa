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
    badge: "Most Popular",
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
    name: "Pay at Counter (Cash)",
    detail: "Settle upon arrival at Utopia Café",
    badge: "In-Person",
    icon: <Banknote className="h-4 w-4 text-[var(--calamansi)]" />,
  },
];

const STATUS_STEPS: { id: CafeOrder["status"]; label: string }[] = [
  { id: "received", label: "Order Received" },
  { id: "brewing", label: "Barista Brewing" },
  { id: "ready", label: "Ready for You" },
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

    await new Promise((resolve) => setTimeout(resolve, 1400));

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
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0A1914]/65 backdrop-blur-xs p-0 sm:p-4"
        onClick={() => setIsCheckoutOpen(false)}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Utopia Café Checkout"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-[var(--border)] shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border)]">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[var(--ink)]">
                {step === "receipt" ? "Order Confirmed" : "Complete Your Order"}
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                {fulfillment === "sunset-preorder"
                  ? `Sunset Pre-Order · ${sunsetSlot} Arrival`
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-6">
            {step === "details" && (
              <form onSubmit={handleSubmitPayment} className="space-y-6">
                {/* Guest Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="checkout-name" className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                      Your Name
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g., Marco Reyes"
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:bg-white focus:border-[var(--matcha)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-phone" className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                      Mobile Number (PH)
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0917 000 0000"
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] font-mono focus:bg-white focus:border-[var(--matcha)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="checkout-notes" className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                    Arrival or Seating Note (Optional)
                  </label>
                  <input
                    id="checkout-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Hoping for a White Island sunset rail spot!"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:bg-white focus:border-[var(--matcha)] focus:outline-none"
                  />
                </div>

                {/* Payment Method Picker */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2.5">
                    Payment Method
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PAYMENT_OPTIONS.map((opt) => {
                      const active = paymentMethod === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPaymentMethod(opt.id)}
                          className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                            active
                              ? "border-[var(--matcha)] bg-[var(--matcha-soft)] ring-1 ring-[var(--matcha)]"
                              : "border-[var(--border)] bg-[var(--surface)]/60 hover:border-[var(--pine)]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
                              {opt.icon}
                              <span>{opt.name}</span>
                            </span>
                            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-[var(--ink-muted)] border border-[var(--border)]">
                              {opt.badge}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[var(--ink-muted)]">{opt.detail}</p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Interactive Payment Preview Box */}
                  {(paymentMethod === "gcash" || paymentMethod === "maya") && (
                    <div className="mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 flex items-center gap-4">
                      <div className="h-16 w-16 rounded-xl bg-white border border-[var(--border)] flex items-center justify-center shrink-0">
                        <QrCode className="h-10 w-10 text-[var(--ink)]" />
                      </div>
                      <div className="text-xs space-y-1">
                        <p className="font-semibold text-[var(--ink)]">
                          {paymentMethod === "gcash" ? "GCash Express Merchant" : "Maya QR Merchant"} · Utopia Café
                        </p>
                        <p className="text-[var(--ink-muted)]">
                          Merchant Ref: <span className="font-mono text-[var(--ink)]">0960 480 7823</span> · Amount:{" "}
                          <span className="font-mono font-semibold text-[var(--ink)]">₱{total}</span>
                        </p>
                        <p className="text-[11px] text-[var(--matcha)] font-medium">
                          Interactive demo mode — confirms instantly &amp; sends directly to the Barista Board.
                        </p>
                      </div>
                    </div>
                  )}

                  {paymentMethod === "card" && (
                    <div className="mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 grid grid-cols-2 gap-3">
                      <div className="col-span-2">
                        <label className="block text-[11px] font-medium text-[var(--ink-muted)] mb-1">
                          Card Number (Demo)
                        </label>
                        <input
                          type="text"
                          value={`4532 •••• •••• ${cardLast4}`}
                          onChange={(e) => setCardLast4(e.target.value.slice(-4))}
                          className="w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 font-mono text-xs text-[var(--ink)]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[var(--ink-muted)] mb-1">Expiry</label>
                        <input
                          type="text"
                          defaultValue="08 / 28"
                          className="w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 font-mono text-xs text-[var(--ink)]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[var(--ink-muted)] mb-1">CVC</label>
                        <input
                          type="text"
                          defaultValue="419"
                          className="w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 font-mono text-xs text-[var(--ink)]"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {error && (
                  <p role="alert" className="rounded-xl bg-[#FEF3F2] border border-[#FECDCA] px-4 py-2.5 text-xs font-medium text-[#B42318]">
                    {error}
                  </p>
                )}

                {/* Order Summary & Submit */}
                <div className="pt-4 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                    <ShieldCheck className="h-4 w-4 text-[var(--matcha)] shrink-0" />
                    <span>PayMongo-ready checkout flow</span>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--pine)] hover:bg-[var(--pine-hover)] text-white px-7 py-3.5 text-sm font-semibold transition-transform active:scale-[0.98] cursor-pointer tabular-nums"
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
                <Loader2 className="mx-auto h-10 w-10 animate-spin text-[var(--matcha)]" />
                <h3 className="font-display text-2xl font-semibold text-[var(--ink)]">
                  Sending order to the Quiboro baristas...
                </h3>
                <p className="text-sm text-[var(--ink-muted)]">
                  Verifying {paymentMethod.toUpperCase()} payment and locking in your order ticket.
                </p>
              </div>
            )}

            {step === "receipt" && activeOrder && (
              <div className="space-y-6">
                {/* Confirmation Banner */}
                <div className="rounded-2xl bg-[var(--pine)] text-white p-5 flex items-start justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80">
                      <CheckCircle2 className="h-4 w-4 text-[#5ED39F]" />
                      <span>
                        {activeOrder.paymentStatus === "paid"
                          ? `Paid via ${activeOrder.paymentMethod.toUpperCase()} · Ref ${activeOrder.paymentReference}`
                          : `Pay at Counter · Ref ${activeOrder.paymentReference}`}
                      </span>
                    </div>
                    <p className="mt-1.5 font-mono text-2xl font-semibold tracking-tight">
                      #{activeOrder.id}
                    </p>
                    <p className="mt-1 text-xs text-white/80">
                      {activeOrder.customerName} · {activeOrder.fulfillmentDetail}
                    </p>
                  </div>
                  <span className="rounded-full bg-white/15 px-3 py-1 font-mono text-sm font-semibold tabular-nums">
                    ₱{activeOrder.total}
                  </span>
                </div>

                {/* Live Order Status Tracker */}
                <div className="rounded-2xl border border-[var(--border)] bg-white p-5">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[var(--matcha)]" />
                      <span>Live Barista Status</span>
                    </span>
                    <span className="text-xs font-semibold capitalize text-[var(--matcha)]">
                      {activeOrder.status === "completed" ? "Picked Up / Served" : activeOrder.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {STATUS_STEPS.map((st, index) => {
                      const reached = index <= currentStatusIndex;
                      return (
                        <div key={st.id} className="space-y-2">
                          <div
                            className={`h-2 rounded-full transition-colors duration-300 ${
                              reached ? "bg-[var(--matcha)]" : "bg-[var(--border)]"
                            }`}
                          />
                          <p
                            className={`text-xs font-medium ${
                              reached ? "text-[var(--ink)]" : "text-[var(--ink-muted)]"
                            }`}
                          >
                            {st.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Itemized Digital Receipt */}
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-2.5 text-sm">
                  {activeOrder.items.map((it, idx) => (
                    <div key={`${it.id}-${idx}`} className="flex justify-between gap-3">
                      <div>
                        <span className="font-mono text-xs text-[var(--ink-muted)] mr-2">{it.quantity}×</span>
                        <span className="font-medium text-[var(--ink)]">{it.name}</span>
                        {it.summary && <p className="text-xs text-[var(--ink-muted)] ml-6">{it.summary}</p>}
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
                  <div className="flex justify-between font-semibold text-[var(--ink)] pt-2.5 border-t border-[var(--border)]">
                    <span>Total</span>
                    <span className="font-mono tabular-nums">₱{activeOrder.total}</span>
                  </div>
                </div>

                {/* Pitch Action */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                  <Link
                    href="/kitchen"
                    target="_blank"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[var(--pine)] bg-white hover:bg-[var(--surface)] text-[var(--pine)] px-5 py-2.5 text-xs font-semibold transition-colors"
                  >
                    <Coffee className="h-3.5 w-3.5" />
                    <span>View Live on Barista Board (/kitchen)</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setIsCheckoutOpen(false)}
                    className="w-full sm:w-auto rounded-full bg-[var(--pine)] text-white px-6 py-2.5 text-sm font-semibold cursor-pointer"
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
