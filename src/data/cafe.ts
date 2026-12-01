export interface CafeInfo {
  name: string;
  tagline: string;
  /**
   * Drop the café's official logo at `public/logo.png` and set `logoUrl: "/logo.png"`.
   * When null, the site renders a refined editorial wordmark automatically.
   */
  logoUrl: string | null;
  location: {
    barangay: string;
    municipality: string;
    province: string;
    landmark: string;
    plusCode: string;
    mapsUrl: string;
    elevationNote: string;
  };
  contact: {
    phoneDisplay: string;
    phoneHref: string;
    email: string;
  };
  hours: {
    summary: string;
    openTime: string;
    closeTime: string;
    sunsetWindow: string;
    note: string;
  };
  rating: {
    score: number;
    reviewCount: number;
    priceRange: string;
  };
  socials: {
    facebook: string;
    instagram: string;
    tiktok: string;
  };
  gettingHere: {
    id: string;
    title: string;
    detail: string;
    estimate: string;
  }[];
  visitingWindows: {
    id: "morning" | "midday" | "sunset";
    window: string;
    title: string;
    weatherNote: string;
    pairingHint: string;
  }[];
}

export const CAFE_INFO: CafeInfo = {
  name: "Utopia Café",
  tagline: "Cliffside specialty coffee & pastries overlooking White Island.",
  logoUrl: null,
  location: {
    barangay: "Brgy. Quiboro",
    municipality: "Mambajao",
    province: "Camiguin",
    landmark: "Near Mt. Hibok-Hibok Volcano Observatory",
    plusCode: "6PG5+W5W, Mambajao, Camiguin",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Utopia+Cafe+6PG5%2BW5W+Mambajao+Camiguin",
    elevationNote: "Perched on the Quiboro ridge above Mambajao town proper",
  },
  contact: {
    phoneDisplay: "0960 480 7823",
    phoneHref: "tel:+639604807823",
    email: "hello@utopiacafe-camiguin.example",
  },
  hours: {
    summary: "8:00 AM – 8:00 PM",
    openTime: "08:00",
    closeTime: "20:00",
    sunsetWindow: "4:00 PM – 5:45 PM",
    note: "Best ridge breeze from 8–10 AM and during golden hour before sunset. Check socials for occasional Tuesday maintenance closures.",
  },
  rating: {
    score: 4.5,
    reviewCount: 409,
    priceRange: "₱120 – ₱400",
  },
  socials: {
    facebook: "https://www.facebook.com/search/top?q=Utopia%20Cafe%20Camiguin",
    instagram: "https://www.instagram.com/explore/tags/utopiacafecamiguin/",
    tiktok: "https://www.tiktok.com/search?q=Utopia%20Cafe%20Camiguin",
  },
  gettingHere: [
    {
      id: "habal",
      title: "Habal-Habal or Tricycle from Mambajao",
      detail: "Flag a motorbike or tricycle from Mambajao town proper and ask for Utopia Café in Quiboro near the Volcano Observatory.",
      estimate: "10–15 min ride · ₱20–₱50",
    },
    {
      id: "motorbike",
      title: "Self-Drive Scooter or Car",
      detail: "Head uphill toward Brgy. Quiboro along the Observatory road. Paved incline with parking right beside the timber deck.",
      estimate: "8 min from Mambajao · 25 min from Benoni Port",
    },
    {
      id: "white-island",
      title: "After White Island Morning Trip",
      detail: "Most guests ride straight up from the Yumbing / Agoho jump-off point for late-morning iced coffee and toasted banana bread.",
      estimate: "12–15 min uphill from Yumbing",
    },
  ],
  visitingWindows: [
    {
      id: "morning",
      window: "8:00 AM – 10:30 AM",
      title: "Crisp Highland Morning",
      weatherNote: "Cool mountain breeze, clear sightline across the Bohol Sea to White Island, quiet deck seats.",
      pairingHint: "Hot Espresso or Spanish Latte + Toasted Walnut Banana Bread",
    },
    {
      id: "midday",
      window: "11:30 AM – 2:30 PM",
      title: "Shaded Indoor Lunch",
      weatherNote: "Outdoor deck catches direct island sun at noon — grab a shaded timber table inside with chilled drinks.",
      pairingHint: "Calamansi Cold Brew Tonic + Tipsy Pig Sourdough Sandwich",
    },
    {
      id: "sunset",
      window: "4:00 PM – 6:00 PM",
      title: "Golden Hour Over White Island",
      weatherNote: "The signature Utopia hour. Pre-order ahead so your drinks are waiting when you claim a cliffside rail seat.",
      pairingHint: "Sea-Salt Cream Americano + Warm Sea-Salt Fudge Brownie",
    },
  ],
};
