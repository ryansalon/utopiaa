"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, ShoppingBag } from "lucide-react";
import { useCafe } from "@/context/CafeContext";

export function OrderToast() {
  const { toastMessage, setIsCartOpen } = useCafe();

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="fixed bottom-5 left-5 z-40 flex items-center gap-3 rounded-full bg-[var(--pine)] text-white pl-4 pr-3 py-2.5 shadow-xl border border-white/15"
        >
          <CheckCircle2 className="h-4 w-4 text-[#5ED39F] shrink-0" />
          <span className="text-xs sm:text-sm font-medium">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--matcha)] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
          >
            <ShoppingBag className="h-3 w-3" />
            <span>View</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
