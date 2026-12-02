"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ShoppingBag } from "lucide-react";
import { useCafe } from "@/context/CafeContext";

export function OrderToast() {
  const { toastMessage, setIsCartOpen } = useCafe();

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-5 left-5 z-40 flex items-center gap-3 rounded-[4px] bg-[var(--pine)] text-white pl-4 pr-2.5 py-2.5 shadow-[var(--shadow-float)] border border-white/15"
        >
          <Check className="h-4 w-4 text-[#5ED39F] shrink-0" />
          <span className="text-xs sm:text-sm font-medium">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="inline-flex items-center gap-1 rounded-[3px] bg-white text-[var(--pine)] px-2.5 py-1 text-xs font-semibold cursor-pointer"
          >
            <ShoppingBag className="h-3 w-3" />
            <span>Tray</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
