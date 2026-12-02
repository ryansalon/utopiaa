"use client";

import React, { useEffect, useRef } from "react";
import { FlyingItemPayload, useCafe } from "@/context/CafeContext";

function FlyingToken({
  flight,
  onArrive,
}: {
  flight: FlyingItemPayload;
  onArrive: (id: string) => void;
}) {
  const elRef = useRef<HTMLDivElement | null>(null);
  const arrivedRef = useRef(false);

  useEffect(() => {
    const node = elRef.current;
    if (!node) return;

    const duration = 620;
    const startTime = performance.now();

    const midX = (flight.startX + flight.endX) / 2;
    const apexLift = Math.min(200, Math.max(95, Math.abs(flight.startY - flight.endY) * 0.35 + 85));
    const ctrlX = midX + (flight.endX > flight.startX ? -24 : 24);
    const ctrlY = Math.min(flight.startY, flight.endY) - apexLift;

    let rafId = 0;
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);

    const tick = (now: number) => {
      const raw = Math.min(1, (now - startTime) / duration);
      const t = ease(raw);
      const inv = 1 - t;

      const x = inv * inv * flight.startX + 2 * inv * t * ctrlX + t * t * flight.endX;
      const y = inv * inv * flight.startY + 2 * inv * t * ctrlY + t * t * flight.endY;

      const scale = raw < 0.22 ? 0.72 + (raw / 0.22) * 0.4 : 1.12 - ((raw - 0.22) / 0.78) * 0.76;
      const opacity = raw > 0.84 ? Math.max(0, 1 - (raw - 0.84) / 0.16) : 1;
      const rotate = (raw - 0.1) * 10;

      node.style.transform = `translate3d(${x - 26}px, ${y - 26}px, 0) scale(${scale}) rotate(${rotate}deg)`;
      node.style.opacity = String(opacity);

      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
      } else if (!arrivedRef.current) {
        arrivedRef.current = true;
        onArrive(flight.id);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [flight, onArrive]);

  return (
    <div
      ref={elRef}
      aria-hidden="true"
      style={{
        transform: `translate3d(${flight.startX - 26}px, ${flight.startY - 26}px, 0) scale(0.75)`,
        willChange: "transform, opacity",
      }}
      className="pointer-events-none fixed top-0 left-0 z-[80] h-[52px] w-[52px] rounded-[4px] p-0.5 bg-white ring-1 ring-[var(--pine)] shadow-[0_12px_28px_-6px_rgba(14,26,21,0.45)]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={flight.image}
        alt=""
        className="h-full w-full rounded-[2px] object-cover"
      />
    </div>
  );
}

export function FlyToCartLayer() {
  const { flyingItems, removeFlyingItem, notifyCartCatch } = useCafe();

  if (flyingItems.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[80] overflow-hidden" aria-hidden="true">
      {flyingItems.map((flight) => (
        <FlyingToken
          key={flight.id}
          flight={flight}
          onArrive={(id) => {
            notifyCartCatch();
            removeFlyingItem(id);
          }}
        />
      ))}
    </div>
  );
}
