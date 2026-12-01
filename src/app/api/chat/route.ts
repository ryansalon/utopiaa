import { NextRequest, NextResponse } from "next/server";
import { MENU_ITEMS } from "@/data/menu";
import { CAFE_INFO } from "@/data/cafe";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatResponsePayload {
  reply: string;
  recommendedItemIds: string[];
  mode: "gemini" | "concierge";
}

function runBuiltInConcierge(userText: string, timeMood: string): ChatResponsePayload {
  const q = userText.toLowerCase();

  // Budget combo parser (e.g. "under 350", "under ₱300", "budget 400")
  const budgetMatch = q.match(/(?:under|below|budget|₱|php|p)\s*(\d{3,4})/);
  if (budgetMatch) {
    const cap = parseInt(budgetMatch[1], 10);
    const drinks = MENU_ITEMS.filter((m) => m.category === "coffee" || m.category === "refreshers");
    const bites = MENU_ITEMS.filter((m) => m.category === "pastries" || m.category === "savory");

    let bestPair: [typeof MENU_ITEMS[0], typeof MENU_ITEMS[0]] | null = null;
    let bestSum = 0;

    for (const d of drinks) {
      for (const b of bites) {
        const sum = d.price + b.price;
        if (sum <= cap && sum > bestSum) {
          bestSum = sum;
          bestPair = [d, b];
        }
      }
    }

    if (bestPair) {
      return {
        reply: `For ₱${cap} or less, I'd pair our **${bestPair[0].name}** (₱${bestPair[0].price}) with the **${bestPair[1].name}** (₱${bestPair[1].price}) — total is **₱${bestSum}**. Both are local favorites on the Quiboro deck. You can tap below to add either straight to your order.`,
        recommendedItemIds: [bestPair[0].id, bestPair[1].id],
        mode: "concierge",
      };
    }

    const affordable = MENU_ITEMS.filter((m) => m.price <= cap).slice(0, 2);
    if (affordable.length > 0) {
      return {
        reply: `Within ₱${cap}, our top picks are the **${affordable.map((i) => `${i.name} (₱${i.price})`).join("** and **")}**. Tap below to add straight to your order.`,
        recommendedItemIds: affordable.map((i) => i.id),
        mode: "concierge",
      };
    }
  }

  // Directions / How to get there / Location
  if (
    q.includes("direction") ||
    q.includes("where") ||
    q.includes("get there") ||
    q.includes("how to") ||
    q.includes("location") ||
    q.includes("habal") ||
    q.includes("tricycle") ||
    q.includes("mambajao") ||
    q.includes("port") ||
    q.includes("white island")
  ) {
    return {
      reply: `We're up on the cliffside of **Brgy. Quiboro, Mambajao** — right near the **Mt. Hibok-Hibok Volcano Observatory** (Google Plus Code: \`6PG5+W5W\`), facing White Island.\n\n• **From Mambajao town proper:** 10–15 mins uphill by habal-habal or tricycle (roughly ₱20–₱50).\n• **From White Island jump-off (Yumbing):** ~15 mins by scooter.\n\nIf you're heading up right after White Island, pre-ordering an iced drink ahead lets you grab a deck seat right away.`,
      recommendedItemIds: ["calamansi-cold-brew", "toasted-banana-bread"],
      mode: "concierge",
    };
  }

  // Sunset / Best time / Weather / Hours / Open
  if (
    q.includes("sunset") ||
    q.includes("best time") ||
    q.includes("open") ||
    q.includes("hour") ||
    q.includes("time") ||
    q.includes("golden")
  ) {
    return {
      reply: `Utopia Café is open **8:00 AM – 8:00 PM**. The two sweet spots are:\n\n• **8:00–10:30 AM** for crisp highland breeze and clear White Island views.\n• **4:00–5:45 PM** for our signature Camiguin sunset.\n\nAt high noon the outdoor deck gets sunny, so we recommend shaded indoor tables with something crisp over ice. For golden hour, try our **Sunset Pre-Order** in the cart!`,
      recommendedItemIds: ["utopia-spanish-latte", "sea-salt-fudge-brownie"],
      mode: "concierge",
    };
  }

  // Hot weather / Refreshing / Iced / Cold
  if (
    q.includes("hot") ||
    q.includes("heat") ||
    q.includes("refresh") ||
    q.includes("cold") ||
    q.includes("iced") ||
    q.includes("noon") ||
    q.includes("summer")
  ) {
    return {
      reply: `To beat the Camiguin afternoon heat, go for the **Camiguin Calamansi Cold Brew** (₱170 — crisp citrus tonic over 18-hour cold brew) or our bestselling **White Island Sea-Salt Americano** (₱160). Both stay bright and refreshing even on warm days.`,
      recommendedItemIds: ["calamansi-cold-brew", "sea-salt-americano"],
      mode: "concierge",
    };
  }

  // Matcha / Non-coffee / Caffeine-free
  if (q.includes("matcha") || q.includes("no coffee") || q.includes("non-coffee") || q.includes("tea")) {
    return {
      reply: `For matcha lovers, we whisk ceremonial Uji matcha to order! Try the **Highland Iced Matcha** (₱165, pure matcha, zero espresso) or level up to the **Hibok-Hibok Dirty Matcha** (₱195) if you want a rich ristretto shot on top.`,
      recommendedItemIds: ["matcha-cloud-latte", "hibok-dirty-matcha"],
      mode: "concierge",
    };
  }

  // Food / Hungry / Lunch / Savory / Pastries / Sweet
  if (
    q.includes("food") ||
    q.includes("hungry") ||
    q.includes("eat") ||
    q.includes("lunch") ||
    q.includes("pastry") ||
    q.includes("bread") ||
    q.includes("brownie") ||
    q.includes("sandwich") ||
    q.includes("snack")
  ) {
    return {
      reply: `If you want a proper cliffside meal, the **Tipsy Pig Sourdough Melt** (₱295) and **Fiery Garlic Cliffside Bites** (₱245) are crowd favorites. For something sweet with coffee, guests rave about our warm **Toasted Walnut Banana Bread** (₱135) and **Volcanic Dark Fudge Brownie** (₱125).`,
      recommendedItemIds: ["tipsy-pig-sandwich", "toasted-banana-bread", "fiery-garlic-bites"],
      mode: "concierge",
    };
  }

  // Payment / GCash / Order / Delivery
  if (q.includes("gcash") || q.includes("pay") || q.includes("maya") || q.includes("deliver") || q.includes("order")) {
    return {
      reply: `You can order right here on the site for **Sunset Pre-Order** (choose a 4:00–5:30 PM arrival slot), **Counter Pickup**, **Table Dine-In**, or **Mambajao Delivery** (₱45 flat fee). We support **GCash, Maya, Card, and Cash at Counter**.`,
      recommendedItemIds: ["utopia-spanish-latte", "toasted-banana-bread"],
      mode: "concierge",
    };
  }

  // Default warm recommendation based on current mood
  if (timeMood === "morning") {
    return {
      reply: `Good morning from the Quiboro ridge! Since it's morning coffee hour, I'd start with our signature **Quiboro Spanish Latte** (₱165) paired with warm **Toasted Walnut Banana Bread** (₱135). Ask me about combos under a budget, non-coffee picks, sunset timing, or directions up from Mambajao!`,
      recommendedItemIds: ["utopia-spanish-latte", "toasted-banana-bread"],
      mode: "concierge",
    };
  }

  return {
    reply: `Welcome to Utopia Café! Overlooking White Island at golden hour, our two most-ordered favorites are the **Quiboro Spanish Latte** (₱165) and the **Hibok-Hibok Dirty Matcha** (₱195), paired with a warm **Volcanic Dark Fudge Brownie** (₱125). Tell me your budget, mood, or ask how to ride up from Mambajao!`,
    recommendedItemIds: ["utopia-spanish-latte", "hibok-dirty-matcha", "sea-salt-fudge-brownie"],
    mode: "concierge",
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const messages: ChatMessage[] = Array.isArray(body?.messages) ? body.messages : [];
    const timeMood: string = body?.timeMood === "morning" ? "morning" : "sunset";
    const lastUserMessage = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";

    const apiKey = process.env.GEMINI_API_KEY;

    // Optional live Gemini API mode when GEMINI_API_KEY is configured in .env.local
    if (apiKey && lastUserMessage) {
      try {
        const menuContext = MENU_ITEMS.map(
          (m) => `- id: "${m.id}" | ${m.name} (${m.category}) | ₱${m.price} | ${m.description} | tags: ${m.tags.join(", ")}`
        ).join("\n");

        const systemInstruction = `You are the friendly AI Barista & Island Concierge for ${CAFE_INFO.name} in ${CAFE_INFO.location.barangay}, ${CAFE_INFO.location.municipality}, ${CAFE_INFO.location.province} (${CAFE_INFO.location.landmark}, Plus Code ${CAFE_INFO.location.plusCode}).
Hours: ${CAFE_INFO.hours.summary}. Sunset peak: ${CAFE_INFO.hours.sunsetWindow}. Rating: ${CAFE_INFO.rating.score} stars (${CAFE_INFO.rating.reviewCount} Google reviews).
Getting here: 10-15 min uphill from Mambajao town proper via habal-habal/tricycle (₱20-₱50) or scooter.
Payments: GCash, Maya, Card, Cash. Fulfillment: Sunset Pre-Order, Counter Pickup, Table Dine-In, Mambajao Delivery (₱45).

MENU:
${menuContext}

Respond concisely (2-4 sentences, warm Filipino hospitality, no emojis overload). Return ONLY valid JSON in this exact shape:
{"reply": "your helpful reply with **bold** item names", "recommendedItemIds": ["item-id-1", "item-id-2"]}`;

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
            apiKey
          )}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemInstruction }] },
              contents: messages.slice(-6).map((m) => ({
                role: m.role === "assistant" ? "model" : "user",
                parts: [{ text: m.content }],
              })),
              generationConfig: {
                temperature: 0.7,
                responseMimeType: "application/json",
              },
            }),
          }
        );

        if (geminiRes.ok) {
          const data = await geminiRes.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = JSON.parse(rawText);
            const validIds = Array.isArray(parsed.recommendedItemIds)
              ? parsed.recommendedItemIds.filter((id: string) => MENU_ITEMS.some((m) => m.id === id)).slice(0, 3)
              : [];
            return NextResponse.json({
              reply: String(parsed.reply || ""),
              recommendedItemIds: validIds,
              mode: "gemini",
            } satisfies ChatResponsePayload);
          }
        }
      } catch {
        // Gracefully fall back to built-in concierge engine so live demos never break
      }
    }

    const fallback = runBuiltInConcierge(lastUserMessage, timeMood);
    return NextResponse.json(fallback);
  } catch {
    return NextResponse.json(
      {
        reply: "Ask me about our bestselling coffees, combos under ₱350, sunset timing, or directions up to Brgy. Quiboro!",
        recommendedItemIds: ["utopia-spanish-latte", "toasted-banana-bread"],
        mode: "concierge",
      } satisfies ChatResponsePayload,
      { status: 200 }
    );
  }
}
