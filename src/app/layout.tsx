import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CafeProvider } from "@/context/CafeContext";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Utopia Café — Brgy. Quiboro, Mambajao, Camiguin",
  description:
    "Cliffside specialty coffee & house-baked pastries overlooking White Island. Open daily 08:00–20:00 in Brgy. Quiboro, Mambajao, Camiguin.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`}>
      <body className="bg-[var(--bg)] text-[var(--ink)] antialiased selection:bg-[#0E1A15] selection:text-white">
        <CafeProvider>{children}</CafeProvider>
      </body>
    </html>
  );
}
