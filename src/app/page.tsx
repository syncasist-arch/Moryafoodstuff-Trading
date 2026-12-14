import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LazyFloatingWhatsApp } from "@/components/layout/LazyFloatingWhatsApp";
import { HeroSection } from "@/components/home/HeroSection";
import { AboutBand } from "@/components/home/AboutBand";
import { CoreProducts } from "@/components/home/CoreProducts";
import { TradeAssurance } from "@/components/home/TradeAssurance";
import { CertificationsStrip } from "@/components/home/CertificationsStrip";
import { CommercialCTA } from "@/components/home/CommercialCTA";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: {
    absolute:
      "Morya Foodstuff Trading LLC | Indian Spices & Dehydrated Products Supplier Dubai",
  },
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F6F4EF]">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <AboutBand />
        <CoreProducts />
        <TradeAssurance />
        <CertificationsStrip />
        <CommercialCTA />
      </main>
      <Footer />
      <LazyFloatingWhatsApp />
    </div>
  );
}
