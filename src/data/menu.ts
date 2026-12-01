export type MenuCategory = "coffee" | "refreshers" | "pastries" | "savory";

export type MoodTag = "Bestseller" | "Sunset Pairing" | "Beat the Heat" | "House Baked" | "Caffeine-Free";

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  image: string;
  tags: MoodTag[];
  customizable: boolean;
  defaultTemp?: "Iced" | "Hot";
  supportsTemp?: boolean;
  supportsMilk?: boolean;
  supportsSweetness?: boolean;
  caffeineLevel?: "High" | "Medium" | "None";
  caloriesHint?: string;
}

export interface CustomizationSelection {
  temperature?: "Iced" | "Hot";
  size?: "Regular (12oz)" | "Large (16oz)";
  milk?: "Full Cream" | "Oat Milk (+₱35)" | "Almond Milk (+₱35)";
  sweetness?: "Regular (100%)" | "Less Sweet (50%)" | "No Sugar (0%)";
  extraShot?: boolean;
  notes?: string;
}

export const MENU_CATEGORIES: { id: "all" | MenuCategory; label: string }[] = [
  { id: "all", label: "Full Menu" },
  { id: "coffee", label: "Signature Coffee" },
  { id: "refreshers", label: "Cold & Matcha" },
  { id: "pastries", label: "House Pastries" },
  { id: "savory", label: "Savory Plates" },
];

/**
 * Representative Utopia Café menu items & realistic Camiguin pricing.
 * Replace names, prices, or images here once Utopia Café provides their latest menu sheet.
 */
export const MENU_ITEMS: MenuItem[] = [
  {
    id: "utopia-spanish-latte",
    name: "Quiboro Spanish Latte",
    category: "coffee",
    price: 165,
    description: "Double-shot highlands espresso poured over chilled velvety milk and toasted condensed milk cream.",
    image: "/images/drink-spanish-latte.jpg",
    tags: ["Bestseller", "Sunset Pairing"],
    customizable: true,
    defaultTemp: "Iced",
    supportsTemp: true,
    supportsMilk: true,
    supportsSweetness: true,
    caffeineLevel: "Medium",
  },
  {
    id: "sea-salt-americano",
    name: "White Island Sea-Salt Americano",
    category: "coffee",
    price: 160,
    description: "Crisp dark-roast espresso crowned with thick whipped sea-salt cold foam for a clean sweet-savory finish.",
    image: "/images/drink-sea-salt-americano.jpg",
    tags: ["Bestseller", "Beat the Heat"],
    customizable: true,
    defaultTemp: "Iced",
    supportsTemp: false,
    supportsMilk: false,
    supportsSweetness: true,
    caffeineLevel: "High",
  },
  {
    id: "hibok-dirty-matcha",
    name: "Hibok-Hibok Dirty Matcha",
    category: "refreshers",
    price: 195,
    description: "Whisked ceremonial Uji matcha layered over creamy milk and topped with a velvety ristretto pull.",
    image: "/images/drink-matcha-hibok.jpg",
    tags: ["Bestseller", "Sunset Pairing"],
    customizable: true,
    defaultTemp: "Iced",
    supportsTemp: true,
    supportsMilk: true,
    supportsSweetness: true,
    caffeineLevel: "High",
  },
  {
    id: "calamansi-cold-brew",
    name: "Camiguin Calamansi Cold Brew",
    category: "refreshers",
    price: 170,
    description: "18-hour slow-steeped volcanic-roast cold brew brightened with fresh local calamansi and sparkling tonic.",
    image: "/images/drink-cold-brew.jpg",
    tags: ["Beat the Heat"],
    customizable: true,
    defaultTemp: "Iced",
    supportsTemp: false,
    supportsMilk: false,
    supportsSweetness: true,
    caffeineLevel: "High",
  },
  {
    id: "cliffside-caramel-macchiato",
    name: "Golden Hour Caramel Latte",
    category: "coffee",
    price: 175,
    description: "Espresso layered with steamed or chilled milk and house-burnt salted caramel drizzle.",
    image: "/images/drink-spanish-latte.jpg",
    tags: ["Sunset Pairing"],
    customizable: true,
    defaultTemp: "Iced",
    supportsTemp: true,
    supportsMilk: true,
    supportsSweetness: true,
    caffeineLevel: "Medium",
  },
  {
    id: "matcha-cloud-latte",
    name: "Highland Iced Matcha",
    category: "refreshers",
    price: 165,
    description: "Pure stone-ground matcha whisked to order over ice and cold milk — smooth, earthy, and zero coffee.",
    image: "/images/drink-matcha-hibok.jpg",
    tags: ["Beat the Heat"],
    customizable: true,
    defaultTemp: "Iced",
    supportsTemp: true,
    supportsMilk: true,
    supportsSweetness: true,
    caffeineLevel: "Medium",
  },
  {
    id: "toasted-banana-bread",
    name: "Toasted Walnut Banana Bread",
    category: "pastries",
    price: 135,
    description: "Two thick, warm-griddled slices of island-banana loaf studded with roasted walnuts and a pat of salted butter.",
    image: "/images/pastry-banana-bread.jpg",
    tags: ["Bestseller", "House Baked"],
    customizable: false,
    caffeineLevel: "None",
  },
  {
    id: "sea-salt-fudge-brownie",
    name: "Volcanic Dark Fudge Brownie",
    category: "pastries",
    price: 125,
    description: "Dense 70% dark chocolate brownie with a glossy crackled crust and a pinch of flaky sea salt. Served warm.",
    image: "/images/pastry-fudge-brownie.jpg",
    tags: ["House Baked", "Sunset Pairing"],
    customizable: false,
    caffeineLevel: "None",
  },
  {
    id: "tipsy-pig-sandwich",
    name: "Tipsy Pig Sourdough Melt",
    category: "savory",
    price: 295,
    description: "Slow-braised glazed pulled pork, melted sharp cheddar, and house pickled slaw pressed on crisp artisan sourdough.",
    image: "/images/food-tipsy-sandwich.jpg",
    tags: ["Bestseller"],
    customizable: false,
    caffeineLevel: "None",
  },
  {
    id: "fiery-garlic-bites",
    name: "Fiery Garlic Cliffside Bites",
    category: "savory",
    price: 245,
    description: "Crisp spiced garlic chicken bites tossed with roasted chili-garlic crunch, herb wedges, and roasted garlic dip.",
    image: "/images/food-garlic-bites.jpg",
    tags: ["Sunset Pairing"],
    customizable: false,
    caffeineLevel: "None",
  },
];

export function calculateCustomizationExtra(selection?: CustomizationSelection): number {
  if (!selection) return 0;
  let extra = 0;
  if (selection.size === "Large (16oz)") extra += 30;
  if (selection.milk === "Oat Milk (+₱35)" || selection.milk === "Almond Milk (+₱35)") extra += 35;
  if (selection.extraShot) extra += 40;
  return extra;
}

export function formatCustomizationSummary(selection?: CustomizationSelection): string {
  if (!selection) return "";
  const parts: string[] = [];
  if (selection.temperature) parts.push(selection.temperature);
  if (selection.size) parts.push(selection.size.split(" ")[0]);
  if (selection.milk && selection.milk !== "Full Cream") parts.push(selection.milk.split(" (")[0]);
  if (selection.sweetness && selection.sweetness !== "Regular (100%)") parts.push(selection.sweetness.split(" (")[0]);
  if (selection.extraShot) parts.push("+Espresso Shot");
  if (selection.notes?.trim()) parts.push(`"${selection.notes.trim()}"`);
  return parts.join(" · ");
}
