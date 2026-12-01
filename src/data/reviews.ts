export type ReviewTheme = "all" | "white-island" | "sunset" | "coffee";

export interface ReviewItem {
  id: string;
  author: string;
  badge: string;
  rating: number;
  dateLabel: string;
  visitContext: string;
  theme: Exclude<ReviewTheme, "all">;
  quote: string;
  recommendedItem: string;
}

export const GOOGLE_RATING_BREAKDOWN = [
  { stars: 5, percent: 74 },
  { stars: 4, percent: 17 },
  { stars: 3, percent: 5 },
  { stars: 2, percent: 2 },
  { stars: 1, percent: 2 },
];

export const REVIEW_TOPICS: { id: ReviewTheme; label: string; mentions?: number }[] = [
  { id: "all", label: "All Reviews", mentions: 409 },
  { id: "white-island", label: "White Island View", mentions: 120 },
  { id: "sunset", label: "Sunset View", mentions: 37 },
  { id: "coffee", label: "Coffee & Food", mentions: 50 },
];

export const REVIEWS: ReviewItem[] = [
  {
    id: "rev-1",
    author: "Marco V.",
    badge: "Local Guide · 286 reviews",
    rating: 5,
    dateLabel: "2 months ago",
    visitContext: "Afternoon · ₱200–400",
    theme: "white-island",
    quote: "The view from the Quiboro deck is unreal — you can see White Island sitting right out in the Bohol Sea. Tip: skip high noon outdoors and head up around 4 PM when the breeze rolls in.",
    recommendedItem: "White Island Sea-Salt Americano",
  },
  {
    id: "rev-2",
    author: "Clarisse D.",
    badge: "Cagayan de Oro Traveler",
    rating: 5,
    dateLabel: "1 month ago",
    visitContext: "Sunset · ₱300–500",
    theme: "sunset",
    quote: "Easily our favorite sunset spot on the whole island. Ordered Spanish lattes and warm fudge brownies right before 5 PM and watched the entire sky turn amber over the coastline.",
    recommendedItem: "Quiboro Spanish Latte & Brownie",
  },
  {
    id: "rev-3",
    author: "Jerrick T.",
    badge: "Remote Worker · Camiguin",
    rating: 5,
    dateLabel: "3 weeks ago",
    visitContext: "Morning · ₱150–300",
    theme: "coffee",
    quote: "Came up after our early White Island boat trip. The toasted walnut banana bread with salted butter and dirty matcha genuinely surprised us — not just a viewpoint, the coffee actually holds up.",
    recommendedItem: "Hibok-Hibok Dirty Matcha",
  },
  {
    id: "rev-4",
    author: "Hannah & Luis",
    badge: "Weekend Island Trip",
    rating: 5,
    dateLabel: "1 month ago",
    visitContext: "Golden Hour · ₱400–600",
    theme: "sunset",
    quote: "Worth every minute of the uphill scooter ride from Mambajao. Grabbed the Tipsy Pig sourdough sandwich and spicy garlic bites to share while watching boats head back from White Island.",
    recommendedItem: "Tipsy Pig Sourdough Melt",
  },
  {
    id: "rev-5",
    author: "Paolo R.",
    badge: "Local Guide · 94 reviews",
    rating: 4,
    dateLabel: "2 months ago",
    visitContext: "Morning · ₱200–350",
    theme: "white-island",
    quote: "Peaceful, breezy, and right near the Volcano Observatory. Super friendly staff and plenty of scenic angles without feeling crowded if you arrive in the morning.",
    recommendedItem: "Camiguin Calamansi Cold Brew",
  },
  {
    id: "rev-6",
    author: "Bea M.",
    badge: "Davao Coffee Hopper",
    rating: 5,
    dateLabel: "3 weeks ago",
    visitContext: "Late Afternoon · ₱200–400",
    theme: "coffee",
    quote: "Ordered the Calamansi Cold Brew after walking around Mambajao in the heat — super crisp and refreshing. Paired it with banana bread and stayed all the way until dusk.",
    recommendedItem: "Toasted Walnut Banana Bread",
  },
];
