# Utopia Café — Mambajao, Camiguin

Pitch-ready interactive website, online ordering flow, hybrid AI Barista concierge, and live Barista Kitchen Board (`/kitchen`) built for **Utopia Café** in Brgy. Quiboro, Mambajao, Camiguin.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the customer website and [http://localhost:3000/kitchen](http://localhost:3000/kitchen) for the live Barista Order Board.

## Swapping in Utopia Café's Real Assets (5 Minutes)

1. **Official Logo:** Place the café's logo file at `public/logo.png` and change `logoUrl: null` to `logoUrl: "/logo.png"` in `src/data/cafe.ts`.
2. **Menu & Exact Prices:** Edit `MENU_ITEMS` in `src/data/menu.ts`.
3. **Real Photos:** Replace any file in `public/images/` with Utopia Café's real photography using the same filenames (or update paths in `src/data/menu.ts`).
4. **Live Gemini AI (Optional):** Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY=...`. Without a key, the `/api/chat` route automatically uses the built-in Utopia Concierge engine so live pitches never break.

## Live Client Pitch Walkthrough

1. Open `/` on the left window and `/kitchen` on the right window (or two browser tabs).
2. Toggle **8 AM Morning ↔ 5 PM Sunset** in the hero to showcase the White Island overlook.
3. Open **Ask AI Barista** and tap *"Coffee + pastry combo under ₱350"* — add a recommendation directly from the AI card.
4. Checkout using **Sunset Pre-Order (4:30 PM)** + **GCash**.
5. Switch to `/kitchen` to watch the order ticket appear immediately, then click **Start Brewing → Mark Ready** and watch the customer's receipt tracker update in real time.
