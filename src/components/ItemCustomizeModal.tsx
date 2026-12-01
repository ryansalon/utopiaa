"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, Check } from "lucide-react";
import { CustomizationSelection, calculateCustomizationExtra } from "@/data/menu";
import { useCafe } from "@/context/CafeContext";

const SIZES: NonNullable<CustomizationSelection["size"]>[] = ["Regular (12oz)", "Large (16oz)"];
const MILKS: NonNullable<CustomizationSelection["milk"]>[] = [
  "Full Cream",
  "Oat Milk (+₱35)",
  "Almond Milk (+₱35)",
];
const SWEETNESS: NonNullable<CustomizationSelection["sweetness"]>[] = [
  "Regular (100%)",
  "Less Sweet (50%)",
  "No Sugar (0%)",
];

export function ItemCustomizeModal() {
  const { customizingItem, setCustomizingItem, addToCart } = useCafe();

  const [temperature, setTemperature] = useState<"Iced" | "Hot">("Iced");
  const [size, setSize] = useState<NonNullable<CustomizationSelection["size"]>>("Regular (12oz)");
  const [milk, setMilk] = useState<NonNullable<CustomizationSelection["milk"]>>("Full Cream");
  const [sweetness, setSweetness] = useState<NonNullable<CustomizationSelection["sweetness"]>>("Regular (100%)");
  const [extraShot, setExtraShot] = useState(false);
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (customizingItem) {
      setTemperature(customizingItem.defaultTemp ?? "Iced");
      setSize("Regular (12oz)");
      setMilk("Full Cream");
      setSweetness("Regular (100%)");
      setExtraShot(false);
      setNotes("");
      setQuantity(1);
    }
  }, [customizingItem]);

  if (!customizingItem) return null;

  const selection: CustomizationSelection = {
    temperature: customizingItem.supportsTemp ? temperature : customizingItem.defaultTemp ?? "Iced",
    size,
    milk: customizingItem.supportsMilk ? milk : undefined,
    sweetness: customizingItem.supportsSweetness ? sweetness : undefined,
    extraShot,
    notes,
  };

  const unitPrice = customizingItem.price + calculateCustomizationExtra(selection);
  const totalPrice = unitPrice * quantity;

  const handleConfirm = () => {
    addToCart(customizingItem, selection, quantity);
    setCustomizingItem(null);
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0A1914]/60 backdrop-blur-xs p-0 sm:p-4"
        onClick={() => setCustomizingItem(null)}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="customize-title"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-[var(--border)] shadow-2xl"
        >
          {/* Top Image & Close */}
          <div className="relative h-48 w-full bg-[var(--surface)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={customizingItem.image}
              alt={customizingItem.name}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => setCustomizingItem(null)}
              aria-label="Close customization dialog"
              className="absolute top-3.5 right-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#102820]/80 text-white hover:bg-[#102820] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <h3 id="customize-title" className="font-display text-2xl font-semibold tracking-[-0.02em] text-[var(--ink)]">
                  {customizingItem.name}
                </h3>
                <span className="font-mono text-lg font-semibold text-[var(--matcha)] tabular-nums">
                  ₱{customizingItem.price}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-[var(--ink-muted)] leading-relaxed">
                {customizingItem.description}
              </p>
            </div>

            {/* Temperature */}
            {customizingItem.supportsTemp && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2.5">
                  Temperature
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(["Iced", "Hot"] as const).map((temp) => (
                    <button
                      key={temp}
                      type="button"
                      onClick={() => setTemperature(temp)}
                      className={`rounded-xl border py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                        temperature === temp
                          ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--pine)]"
                      }`}
                    >
                      {temp}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Cup Size */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2.5">
                Size
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer flex items-center justify-between ${
                      size === s
                        ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--pine)]"
                    }`}
                  >
                    <span>{s.split(" ")[0]}</span>
                    <span className="font-mono text-xs opacity-80">
                      {s.includes("Large") ? "+₱30" : "Included"}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Milk Option */}
            {customizingItem.supportsMilk && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2.5">
                  Milk Choice
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {MILKS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMilk(m)}
                      className={`rounded-xl border px-3 py-2.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                        milk === m
                          ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--pine)]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sweetness */}
            {customizingItem.supportsSweetness && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2.5">
                  Sweetness Level
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {SWEETNESS.map((sw) => (
                    <button
                      key={sw}
                      type="button"
                      onClick={() => setSweetness(sw)}
                      className={`rounded-xl border px-2.5 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                        sweetness === sw
                          ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--pine)]"
                      }`}
                    >
                      {sw.split(" (")[0]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Extra Espresso Shot */}
            <label className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 cursor-pointer">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={extraShot}
                  onChange={(e) => setExtraShot(e.target.checked)}
                  className="sr-only"
                />
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                    extraShot
                      ? "border-[var(--matcha)] bg-[var(--matcha)] text-white"
                      : "border-[var(--border)] bg-white"
                  }`}
                >
                  {extraShot && <Check className="h-3.5 w-3.5" />}
                </span>
                <span className="text-sm font-medium text-[var(--ink)]">Add Extra Espresso Shot</span>
              </div>
              <span className="font-mono text-xs font-medium text-[var(--ink-muted)]">+₱40</span>
            </label>

            {/* Special Notes */}
            <div>
              <label htmlFor="drink-notes" className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2">
                Barista Notes (Optional)
              </label>
              <input
                id="drink-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Less ice, serve in takeaway cup..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 focus:bg-white focus:border-[var(--matcha)] focus:outline-none"
              />
            </div>

            {/* Footer Action Bar */}
            <div className="pt-2 flex items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)] p-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="h-9 w-9 flex items-center justify-center rounded-full text-[var(--ink)] hover:bg-white cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="h-9 w-9 flex items-center justify-center rounded-full text-[var(--ink)] hover:bg-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirm}
                className="flex-1 rounded-full bg-[var(--pine)] hover:bg-[var(--pine-hover)] text-white py-3.5 px-5 text-sm font-semibold transition-transform active:scale-[0.98] cursor-pointer tabular-nums"
              >
                Add to Order · ₱{totalPrice}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
