"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Send, Plus, Check, RotateCcw } from "lucide-react";
import { MENU_ITEMS } from "@/data/menu";
import { useCafe } from "@/context/CafeContext";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommendedItemIds?: string[];
  outOfScope?: boolean;
  mode?: "gemini" | "concierge";
}

const INITIAL_PROMPTS = [
  "Combo under ₱350",
  "Greet me in Español",
  "Do you have oat milk?",
  "Directions from Mambajao",
];

const WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Hey! Welcome up to **Utopia Café**—I'm here at the bar if you need help picking a drink, timing the White Island sunset, or finding your way up Quiboro. Talk to me in whatever language feels comfiest—English, Tagalog, Bisaya, Korean, Japanese, Spanish, French, or more!",
};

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
                className="rounded-[3px] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--ink)]"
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
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [quickPrompts, setQuickPrompts] = useState<string[]>(INITIAL_PROMPTS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [showFloatingTrigger, setShowFloatingTrigger] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateTriggerVisibility = () => {
      const threshold = Math.max(260, window.innerHeight * 0.45);
      setShowFloatingTrigger(window.scrollY > threshold);
    };
    updateTriggerVisibility();
    window.addEventListener("scroll", updateTriggerVisibility, { passive: true });
    window.addEventListener("resize", updateTriggerVisibility, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateTriggerVisibility);
      window.removeEventListener("resize", updateTriggerVisibility);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isChatOpen]);

  const handleReset = () => {
    setMessages([WELCOME_MESSAGE]);
    setQuickPrompts(INITIAL_PROMPTS);
    setInput("");
  };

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
      const [res] = await Promise.all([
        fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
            timeMood,
          }),
        }),
        new Promise((resolve) => setTimeout(resolve, 620)),
      ]);
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: "assistant",
          content: data.reply || "Tell me what kind of coffee or snack you're craving!",
          recommendedItemIds: Array.isArray(data.recommendedItemIds) ? data.recommendedItemIds : [],
          outOfScope: Boolean(data.outOfScope),
          mode: data.mode,
        },
      ]);
      if (Array.isArray(data.suggestedFollowUps) && data.suggestedFollowUps.length > 0) {
        setQuickPrompts(data.suggestedFollowUps);
      }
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

  const handleQuickAdd = (itemId: string, sourceEl: HTMLElement) => {
    const found = MENU_ITEMS.find((m) => m.id === itemId);
    if (!found) return;
    addToCart(found, undefined, 1, sourceEl);
    setJustAddedId(itemId);
    setTimeout(() => setJustAddedId((curr) => (curr === itemId ? null : curr)), 1200);
  };

  return (
    <>
      {/* Sharp Floating Trigger — reveals once the user scrolls past the hero */}
      <AnimatePresence>
        {!isChatOpen && showFloatingTrigger && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => setIsChatOpen(true)}
            aria-label="Open Utopia AI Barista chat"
            className="fixed bottom-5 right-5 z-40 inline-flex h-11 items-center gap-2.5 rounded-[4px] bg-[var(--pine)] hover:bg-[var(--pine-hover)] text-white px-4 shadow-[var(--shadow-float)] border border-white/15 transition-colors cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#E8A44A]" />
            <span className="text-xs font-medium tracking-[0.02em] uppercase font-mono">AI Barista</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Expandable Architectural Chat Panel */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            role="dialog"
            aria-label="Utopia AI Barista Assistant"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[410px] h-[min(620px,84vh)] z-50 flex flex-col rounded-[6px] border border-[var(--border-strong)] bg-white shadow-[var(--shadow-float)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-[var(--pine)] text-white px-5 py-4">
              <div>
                <p className="font-display text-sm font-semibold tracking-[-0.01em] uppercase">
                  Utopia AI Barista
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-white/65 mt-0.5">
                  Multilingual · Asia, Europe &amp; PH
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Reset chat conversation"
                    title="New conversation"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsChatOpen(false)}
                  aria-label="Close AI Barista"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[var(--surface)]/65">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-[4px] px-4 py-3 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[var(--pine)] text-white"
                        : msg.outOfScope
                        ? "bg-[#FDF8EE] border border-[#E5CFA0] text-[var(--ink)]"
                        : "bg-white border border-[var(--border)] text-[var(--ink-muted)]"
                    }`}
                  >
                    {msg.role === "user" ? msg.content : renderFormattedText(msg.content)}
                  </div>

                  {msg.role === "assistant" && msg.recommendedItemIds && msg.recommendedItemIds.length > 0 && (
                    <div className="mt-2 w-full max-w-[92%] space-y-1.5">
                      {msg.recommendedItemIds.map((id) => {
                        const item = MENU_ITEMS.find((m) => m.id === id);
                        if (!item) return null;
                        const added = justAddedId === item.id;
                        return (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-2.5 rounded-[4px] border border-[var(--border)] bg-white p-2"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-10 w-10 rounded-[3px] object-cover shrink-0 bg-[var(--surface)]"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-medium text-[var(--ink)] truncate">{item.name}</p>
                                <p className="font-mono text-[11px] text-[var(--matcha)] tabular-nums">₱{item.price}</p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => handleQuickAdd(item.id, e.currentTarget)}
                              className={`shrink-0 inline-flex h-8 items-center gap-1 rounded-[3px] px-3 text-xs font-medium transition-colors cursor-pointer ${
                                added
                                  ? "bg-[var(--matcha)] text-white"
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
                </motion.div>
              ))}

              {loading && (
                <div className="flex items-start">
                  <div className="rounded-[4px] border border-[var(--border)] bg-white px-4 py-3 text-xs text-[var(--ink-muted)] flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--matcha)] animate-pulse" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--matcha)] animate-pulse [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--matcha)] animate-pulse [animation-delay:300ms]" />
                  </div>
                </div>
              )}
            </div>

            {/* Dynamic Follow-Up Chips */}
            <div className="px-4 py-2 bg-white flex gap-1.5 overflow-x-auto border-t border-[var(--border)]">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  disabled={loading}
                  className="shrink-0 h-7 rounded-[3px] border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--pine)] px-2.5 text-[11px] font-medium text-[var(--ink)] transition-colors cursor-pointer"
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
                placeholder="Ask in any language..."
                aria-label="Message Utopia AI Barista"
                className="flex-1 h-10 rounded-[4px] border border-[var(--border-strong)] bg-white px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/65 focus:border-[var(--pine)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] bg-[var(--pine)] hover:bg-[var(--pine-hover)] disabled:opacity-45 text-white transition-colors cursor-pointer shrink-0"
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
