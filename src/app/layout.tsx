import type { Metadata } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk, Azeret_Mono } from "next/font/google";
import "./globals.css";
import { CafeProvider } from "@/context/CafeContext";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
  display: "swap",
});

const azeret = Azeret_Mono({
  subsets: ["latin"],
  variable: "--font-azeret",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Utopia Café — Cliffside Coffee & White Island View · Mambajao, Camiguin",
  description:
    "Perched in Brgy. Quiboro near the Mt. Hibok-Hibok Volcano Observatory. Specialty coffee, toasted banana bread, sunset pre-orders, and panoramic views of White Island.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bricolage.variable} ${hanken.variable} ${azeret.variable}`}>
      <body className="bg-[var(--bg)] text-[var(--ink)] antialiased selection:bg-[#102820] selection:text-white">
        <CafeProvider>{children}</CafeProvider>
      </body>
    </html>
  );
}
