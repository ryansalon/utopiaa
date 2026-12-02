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

  const handleConfirm = (e: React.MouseEvent<HTMLButtonElement>) => {
    addToCart(customizingItem, selection, quantity, e.currentTarget);
    setCustomizingItem(null);
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0A1510]/65 backdrop-blur-xs p-0 sm:p-4"
        onClick={() => setCustomizingItem(null)}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="customize-title"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-[8px] sm:rounded-[6px] bg-white border border-[var(--border)] shadow-[var(--shadow-float)]"
        >
          {/* Top Image & Close */}
          <div className="relative h-52 w-full bg-[var(--surface)]">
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
              className="absolute top-3.5 right-3.5 inline-flex h-9 w-9 items-center justify-center rounded-[4px] bg-[#0E1A15]/85 text-white hover:bg-[#0E1A15] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            <div className="pb-4 border-b border-[var(--border)]">
              <div className="flex items-baseline justify-between gap-2">
                <h3 id="customize-title" className="font-display text-2xl font-medium tracking-[-0.03em] text-[var(--ink)]">
                  {customizingItem.name}
                </h3>
                <span className="font-mono text-base font-medium text-[var(--matcha)] tabular-nums">
                  ₱{customizingItem.price}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-[var(--ink-muted)] leading-relaxed">
                {customizingItem.description}
              </p>
            </div>

            {customizingItem.supportsTemp && (
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] mb-2">
                  Temperature
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(["Iced", "Hot"] as const).map((temp) => (
                    <button
                      key={temp}
                      type="button"
                      onClick={() => setTemperature(temp)}
                      className={`h-10 rounded-[4px] border text-sm font-medium transition-colors cursor-pointer ${
                        temperature === temp
                          ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                          : "border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--pine)]"
                      }`}
                    >
                      {temp}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] mb-2">
                Size
              </p>
              <div className="grid grid-cols-2 gap-2">
                {SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`h-10 rounded-[4px] border px-3 text-sm font-medium transition-colors cursor-pointer flex items-center justify-between ${
                      size === s
                        ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                        : "border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--pine)]"
                    }`}
                  >
                    <span>{s.split(" ")[0]}</span>
                    <span className="font-mono text-xs opacity-75">
                      {s.includes("Large") ? "+₱30" : "Std"}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {customizingItem.supportsMilk && (
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] mb-2">
                  Milk
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {MILKS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMilk(m)}
                      className={`h-10 rounded-[4px] border px-3 text-xs font-medium transition-colors cursor-pointer ${
                        milk === m
                          ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                          : "border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--pine)]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {customizingItem.supportsSweetness && (
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] mb-2">
                  Sweetness
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {SWEETNESS.map((sw) => (
                    <button
                      key={sw}
                      type="button"
                      onClick={() => setSweetness(sw)}
                      className={`h-10 rounded-[4px] border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                        sweetness === sw
                          ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                          : "border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--pine)]"
                      }`}
                    >
                      {sw.split(" (")[0]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <label className="flex items-center justify-between rounded-[4px] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 cursor-pointer hover:border-[var(--pine)] transition-colors">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={extraShot}
                  onChange={(e) => setExtraShot(e.target.checked)}
                  className="sr-only"
                />
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-[2px] border transition-colors ${
                    extraShot
                      ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                      : "border-[var(--border-strong)] bg-white"
                  }`}
                >
                  {extraShot && <Check className="h-3 w-3" />}
                </span>
                <span className="text-sm font-medium text-[var(--ink)]">Extra Espresso Shot</span>
              </div>
              <span className="font-mono text-xs text-[var(--matcha)]">+₱40</span>
            </label>

            <div>
              <label htmlFor="drink-notes" className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] mb-2">
                Barista Note
              </label>
              <input
                id="drink-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Less ice, takeaway cup..."
                className="w-full h-10 rounded-[4px] border border-[var(--border-strong)] bg-white px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60 focus:border-[var(--pine)] focus:outline-none"
              />
            </div>

            <div className="pt-2 flex items-center gap-3">
              <div className="inline-flex h-11 items-center rounded-[4px] border border-[var(--border-strong)] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="h-10 w-10 flex items-center justify-center text-[var(--ink)] hover:bg-[var(--surface)] cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center font-mono text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="h-10 w-10 flex items-center justify-center text-[var(--ink)] hover:bg-[var(--surface)] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirm}
                className="flex-1 btn-pine h-11 px-5 text-sm tabular-nums"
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
