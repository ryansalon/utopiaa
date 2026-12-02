import React from "react";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { CliffsideStory } from "@/components/CliffsideStory";
import { MenuSection } from "@/components/MenuSection";
import { ReviewsSection } from "@/components/ReviewsSection";
import { VisitSection } from "@/components/VisitSection";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { ItemCustomizeModal } from "@/components/ItemCustomizeModal";
import { CheckoutModal } from "@/components/CheckoutModal";
import { AiBaristaWidget } from "@/components/AiBaristaWidget";
import { OrderToast } from "@/components/OrderToast";
import { FlyToCartLayer } from "@/components/FlyToCartLayer";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#menu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[var(--pine)] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to menu
      </a>

      <Navbar />

      <main className="flex-1">
        <HeroSection />
        <CliffsideStory />
        <MenuSection />
        <ReviewsSection />
        <VisitSection />
      </main>

      <Footer />

      {/* Interactive Overlays & Parabolic Fly-to-Cart Layer */}
      <CartDrawer />
      <ItemCustomizeModal />
      <CheckoutModal />
      <AiBaristaWidget />
      <OrderToast />
      <FlyToCartLayer />
    </div>
  );
}
