"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Send, Plus, Check, Compass } from "lucide-react";
import { MENU_ITEMS } from "@/data/menu";
import { useCafe } from "@/context/CafeContext";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommendedItemIds?: string[];
  mode?: "gemini" | "concierge";
}

const QUICK_PROMPTS = [
  "Coffee + pastry combo under ₱350",
  "Best cold drink for a hot afternoon",
  "What time is the White Island sunset?",
  "How do I get there from Mambajao?",
];

function renderFormattedText(text: string) {
  const lines = text.split("\n");
  return lines.map((line, lineIdx) => {
    const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <p key={lineIdx} className={lineIdx > 0 ? "mt-1.5" : undefined}>
        {tokens.map((tok, i) => {
          if (tok.startsWith("**") && tok.endsWith("**")) {
            return (
              <strong key={i} className="font-semibold text-[var(--ink)]">
                {tok.slice(2, -2)}
              </strong>
            );
          }
          if (tok.startsWith("`") && tok.endsWith("`")) {
            return (
              <code
                key={i}
                className="rounded bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--ink)]"
              >
                {tok.slice(1, -1)}
              </code>
            );
          }
          return <React.Fragment key={i}>{tok}</React.Fragment>;
        })}
      </p>
    );
  });
}

export function AiBaristaWidget() {
  const { isChatOpen, setIsChatOpen, timeMood, addToCart } = useCafe();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Maayong adlaw! I'm your **Utopia AI Barista & Cliffside Guide**. Ask me for drink pairings under a budget, sunset tips over White Island, or directions up to Brgy. Quiboro — and add any recommendation straight to your order.",
      recommendedItemIds: ["utopia-spanish-latte", "toasted-banana-bread"],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isChatOpen]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
          timeMood,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: "assistant",
          content: data.reply || "Tell me what kind of coffee or snack you're craving!",
          recommendedItemIds: Array.isArray(data.recommendedItemIds) ? data.recommendedItemIds : [],
          mode: data.mode,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            "Looks like the highland signal blinked for a second. Try asking again — or grab our bestselling **Quiboro Spanish Latte** below!",
          recommendedItemIds: ["utopia-spanish-latte"],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAdd = (itemId: string) => {
    const found = MENU_ITEMS.find((m) => m.id === itemId);
    if (!found) return;
    addToCart(found);
    setJustAddedId(itemId);
    setTimeout(() => setJustAddedId((curr) => (curr === itemId ? null : curr)), 1400);
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <AnimatePresence>
        {!isChatOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 12 }}
            onClick={() => setIsChatOpen(true)}
            aria-label="Open Utopia AI Barista chat"
            className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-[var(--pine)] hover:bg-[var(--pine-hover)] text-white pl-4 pr-5 py-3.5 shadow-xl border border-white/15 transition-transform active:scale-95 cursor-pointer"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#5ED39F] opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#5ED39F]" />
            </span>
            <Sparkles className="h-4 w-4 text-[#F0AC4A]" />
            <span className="text-sm font-semibold">Ask AI Barista</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Expandable Chat Drawer */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            role="dialog"
            aria-label="Utopia AI Barista Assistant"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.22 }}
            className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[400px] h-[min(600px,82vh)] z-50 flex flex-col rounded-3xl border border-[var(--border)] bg-white shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-[var(--pine)] text-white px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--matcha)] text-white">
                  <Compass className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-display text-base font-semibold leading-tight">Utopia AI Barista</p>
                  <p className="text-[11px] text-white/75">Menu pairings · Sunset tips · Quiboro guide</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                aria-label="Close AI Barista"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages Area */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[var(--surface)]/45">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[var(--pine)] text-white rounded-br-sm"
                        : "bg-white border border-[var(--border)] text-[var(--ink-muted)] rounded-bl-sm"
                    }`}
                  >
                    {msg.role === "user" ? msg.content : renderFormattedText(msg.content)}
                  </div>

                  {/* Interactive Recommended Item Cards inside Chat */}
                  {msg.role === "assistant" && msg.recommendedItemIds && msg.recommendedItemIds.length > 0 && (
                    <div className="mt-2 w-full max-w-[92%] space-y-2">
                      {msg.recommendedItemIds.map((id) => {
                        const item = MENU_ITEMS.find((m) => m.id === id);
                        if (!item) return null;
                        const added = justAddedId === item.id;
                        return (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-2.5 rounded-xl border border-[var(--border)] bg-white p-2.5"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-11 w-11 rounded-lg object-cover shrink-0 bg-[var(--surface)]"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-[var(--ink)] truncate">{item.name}</p>
                                <p className="font-mono text-xs text-[var(--matcha)] tabular-nums">₱{item.price}</p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleQuickAdd(item.id)}
                              className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                added
                                  ? "bg-[var(--calamansi)] text-[#102820]"
                                  : "bg-[var(--pine)] hover:bg-[var(--pine-hover)] text-white"
                              }`}
                            >
                              {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                              <span>{added ? "Added" : "Add"}</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-start">
                  <div className="rounded-2xl rounded-bl-sm border border-[var(--border)] bg-white px-4 py-3 text-xs text-[var(--ink-muted)] flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--matcha)] animate-pulse" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--matcha)] animate-pulse [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--matcha)] animate-pulse [animation-delay:300ms]" />
                  </div>
                </div>
              )}
            </div>

            {/* Quick Suggestion Chips */}
            <div className="px-4 py-2 bg-white flex gap-1.5 overflow-x-auto border-t border-[var(--border)]/60">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  disabled={loading}
                  className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--matcha)] px-3 py-1.5 text-[11px] font-medium text-[var(--ink)] transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="border-t border-[var(--border)] bg-white p-3 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask for a drink, combo, or directions..."
                aria-label="Message Utopia AI Barista"
                className="flex-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/75 focus:bg-white focus:border-[var(--matcha)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--pine)] hover:bg-[var(--pine-hover)] disabled:opacity-45 text-white transition-colors cursor-pointer shrink-0"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
