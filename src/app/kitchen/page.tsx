"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Coffee, Plus, CheckCircle2, Clock, Flame, Sparkles, Smartphone } from "lucide-react";
import { CafeOrder, OrderStatus, useCafe } from "@/context/CafeContext";

const COLUMNS: { status: OrderStatus; label: string; next?: OrderStatus; actionLabel?: string }[] = [
  { status: "received", label: "Incoming Orders", next: "brewing", actionLabel: "Start Brewing" },
  { status: "brewing", label: "On the Bar", next: "ready", actionLabel: "Mark Ready" },
  { status: "ready", label: "Ready for Pickup", next: "completed", actionLabel: "Complete" },
];

export default function KitchenBoardPage() {
  const { orders, updateOrderStatus, seedSampleOrder } = useCafe();
  const [showCompleted, setShowCompleted] = useState(false);

  const activeOrders = orders.filter((o) => o.status !== "completed");
  const completedOrders = orders.filter((o) => o.status === "completed");
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const sunsetCount = orders.filter((o) => o.fulfillment === "sunset-preorder").length;

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleTimeString("en-PH", {
        hour: "numeric",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1B15] text-white">
      {/* Top Bar */}
      <header className="border-b border-white/12 bg-[#102820] sticky top-0 z-30">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 hover:border-white/50 px-3.5 py-1.5 text-xs font-medium text-white/85 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Customer Site</span>
            </Link>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.025em]">
                Utopia Barista Order Board
              </h1>
              <p className="text-xs text-white/65">
                Live cross-tab sync · Status updates reflect immediately on the guest&apos;s receipt
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => seedSampleOrder()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--matcha)] hover:bg-[var(--matcha-hover)] text-white px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Trigger Sample Tourist Order</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 sm:px-8 py-8 space-y-8">
        {/* Compact Operational KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-white/12 bg-[#102820] p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-white/65">Active Tickets</p>
              <p className="mt-1 font-mono text-3xl font-semibold tabular-nums">{activeOrders.length}</p>
            </div>
            <Flame className="h-6 w-6 text-[#F0AC4A]" />
          </div>
          <div className="rounded-2xl border border-white/12 bg-[#102820] p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-white/65">Sunset Pre-Orders</p>
              <p className="mt-1 font-mono text-3xl font-semibold tabular-nums">{sunsetCount}</p>
            </div>
            <Clock className="h-6 w-6 text-[#F0AC4A]" />
          </div>
          <div className="rounded-2xl border border-white/12 bg-[#102820] p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-white/65">Session Orders Total</p>
              <p className="mt-1 font-mono text-3xl font-semibold tabular-nums">₱{totalRevenue.toLocaleString()}</p>
            </div>
            <Smartphone className="h-6 w-6 text-[#5ED39F]" />
          </div>
        </div>

        {/* Empty State Pitch Helper */}
        {orders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/20 bg-[#102820] p-12 text-center">
            <Coffee className="mx-auto h-10 w-10 text-[#5ED39F]" />
            <h2 className="mt-4 font-display text-2xl font-semibold">Waiting for incoming orders</h2>
            <p className="mt-2 text-sm text-white/70 max-w-md mx-auto leading-relaxed">
              Place an order on the main Utopia Café website in another tab and watch it arrive here instantly — or click below to simulate a guest&apos;s 4:30 PM Sunset Pre-Order.
            </p>
            <button
              type="button"
              onClick={() => seedSampleOrder()}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--matcha)] hover:bg-[var(--matcha-hover)] text-white px-6 py-3 text-sm font-semibold cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>Simulate Sunset Pre-Order</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {COLUMNS.map((col) => {
              const colOrders = orders.filter((o) => o.status === col.status);
              return (
                <section
                  key={col.status}
                  className="rounded-2xl border border-white/12 bg-[#102820] p-4 space-y-4"
                >
                  <div className="flex items-center justify-between px-1 pb-2 border-b border-white/10">
                    <h2 className="text-sm font-semibold text-white">{col.label}</h2>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-xs tabular-nums">
                      {colOrders.length}
                    </span>
                  </div>

                  {colOrders.length === 0 ? (
                    <p className="py-10 text-center text-xs text-white/45">No tickets in this stage</p>
                  ) : (
                    <div className="space-y-3">
                      {colOrders.map((order: CafeOrder) => (
                        <article
                          key={order.id}
                          className="rounded-xl border border-white/15 bg-[#153329] p-4 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="font-mono text-sm font-semibold text-[#5ED39F]">
                                #{order.id}
                              </span>
                              <p className="text-sm font-semibold text-white mt-0.5">
                                {order.customerName}
                              </p>
                              <p className="text-[11px] font-mono text-white/60">
                                {order.customerPhone} · {formatTime(order.createdAt)}
                              </p>
                            </div>
                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
                                order.paymentStatus === "paid"
                                  ? "bg-[#1F6E50] text-white"
                                  : "bg-[#3C2E14] text-[#F0AC4A]"
                              }`}
                            >
                              {order.paymentStatus === "paid"
                                ? `${order.paymentMethod} Paid`
                                : "Cash Counter"}
                            </span>
                          </div>

                          <div className="rounded-lg bg-[#0B1B15] px-3 py-2 text-xs text-[#F0AC4A] font-medium">
                            {order.fulfillmentDetail}
                          </div>

                          <ul className="space-y-1.5 text-xs">
                            {order.items.map((item, i) => (
                              <li key={`${item.id}-${i}`} className="flex justify-between gap-2">
                                <div>
                                  <span className="font-mono text-[#5ED39F] mr-1.5">{item.quantity}×</span>
                                  <span className="text-white font-medium">{item.name}</span>
                                  {item.summary && (
                                    <p className="text-[11px] text-white/60 ml-5">{item.summary}</p>
                                  )}
                                </div>
                                <span className="font-mono text-white/75 tabular-nums">
                                  ₱{item.unitPrice * item.quantity}
                                </span>
                              </li>
                            ))}
                          </ul>

                          {order.notes && (
                            <p className="text-[11px] italic text-white/70 border-t border-white/10 pt-2">
                              Note: {order.notes}
                            </p>
                          )}

                          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3">
                            <span className="font-mono text-sm font-semibold tabular-nums">
                              ₱{order.total}
                            </span>
                            {col.next && (
                              <button
                                type="button"
                                onClick={() => updateOrderStatus(order.id, col.next!)}
                                className="rounded-full bg-white hover:bg-[var(--surface)] text-[#102820] px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                              >
                                {col.actionLabel}
                              </button>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}

        {/* Completed Toggle */}
        {completedOrders.length > 0 && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowCompleted((s) => !s)}
              className="inline-flex items-center gap-2 text-xs font-medium text-white/75 hover:text-white cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4 text-[#5ED39F]" />
              <span>
                {showCompleted ? "Hide" : "Show"} {completedOrders.length} completed order
                {completedOrders.length > 1 ? "s" : ""}
              </span>
            </button>
            {showCompleted && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {completedOrders.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-xl border border-white/10 bg-[#102820] px-4 py-3 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-mono text-[#5ED39F]">#{o.id}</span>
                      <span className="mx-2 text-white/40">·</span>
                      <span className="text-white">{o.customerName}</span>
                    </div>
                    <span className="font-mono text-white/75 tabular-nums">₱{o.total}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
