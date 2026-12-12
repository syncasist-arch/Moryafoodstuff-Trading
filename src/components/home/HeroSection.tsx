import Link from "next/link";
import Image from "next/image";
import { Leaf } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative bg-[#06152D] text-[#F6F4EF] border-b border-[#C59B3E]/20 overflow-hidden">
      {/* ── Foreground Content Container ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pt-10 pb-8 sm:pt-14 sm:pb-12 lg:pt-20 lg:pb-16">
          {/* Left Column (60% / 7 cols desktop) */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-7">
            {/* Top Botanical Tag */}
            <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#4CAF50]">
              <Leaf className="w-3.5 h-3.5 text-[#2B7A30] shrink-0" />
              <span>DUBAI, UAE &nbsp;&bull;&nbsp; PURE FARM TO YOUR KITCHEN</span>
            </div>

            {/* Stately Serif Headline */}
            <h1 className="font-serif text-[40px] sm:text-5xl lg:text-7xl font-semibold tracking-tight leading-[1.06] text-white">
              From Indian Soil
              <br />
              to{" "}
              <span className="text-[#C59B3E] italic font-serif font-normal">
                Global Kitchens
              </span>
            </h1>

            {/* Subtitle in Soft Ivory */}
            <p className="text-sm sm:text-base lg:text-lg text-[#F6F4EF]/80 max-w-xl leading-relaxed font-light">
              Morya Foodstuff Trading LLC engages in the commercial supply and wholesale trading of select agricultural commodities and whole spices.
            </p>

            {/* Dual Horizontal CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4 pt-2">
              <Link
                href="/products"
                className="btn-gold-sheen inline-flex items-center justify-center px-7 py-3.5 text-[#06152D] text-xs font-semibold uppercase tracking-widest rounded-[2px] transition-opacity"
              >
                <span className="relative z-10">Explore Export Catalogue</span>
              </Link>
              <Link
                href="/request-quote"
                className="inline-flex items-center justify-center px-7 py-3.5 bg-white/[0.04] border border-[#C59B3E]/50 hover:bg-[#C59B3E]/15 hover:border-[#C59B3E] text-[#F6F4EF] text-xs font-semibold uppercase tracking-widest rounded-[2px] transition-colors"
              >
                Request Formal Quote
              </Link>
            </div>
          </div>

          {/* Right Column (40% / 5 cols desktop + clean mobile stack) */}
          <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
            {/* Subtle Ambient Gold Glow behind spice sacks frame */}
            <div
              className="ambient-gold-glow absolute -inset-10 sm:-inset-14 pointer-events-none"
              aria-hidden="true"
            />

            {/* Framed Image Container with 1px champagne border and soft outer glow */}
            <div className="relative w-full aspect-[16/10] lg:aspect-[4/4.35] border border-[#C59B3E]/35 shadow-[0_0_50px_rgba(197,155,62,0.12)] rounded-sm overflow-hidden bg-[#06152D]">
              <Image
                src="/images/hero-spices.webp"
                alt="Burlap sacks of whole nutmeg, turmeric fingers, and dry ginger"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-right"
              />
              {/* Soft edge scrims for depth */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(to right, rgba(6,21,45,0.45) 0%, rgba(6,21,45,0.08) 38%, transparent 100%)",
                }}
              />
              <div
                className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
                style={{
                  background: "linear-gradient(to top, rgba(6,21,45,0.82) 0%, transparent 100%)",
                }}
              />

              {/* Crisp Supply Badge (solid translucent navy, zero costly backdrop-blur repaint) */}
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-auto sm:right-4 flex justify-center sm:justify-end">
                <div className="bg-[#06152D]/90 border border-white/20 shadow-xl px-4 py-2 rounded-[2px]">
                  <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#F6F4EF]/95 font-medium text-center">
                    Dubai Commercial Supply &nbsp;&bull;&nbsp; FCL &amp; Bulk Lots
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom Tier: Subtle Gold Divider & 3-Metric Wide-Spaced Bar ── */}
        <div className="border-t border-[#C59B3E]/20 py-4">
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.25em] text-[#F6F4EF]/75 font-medium text-center lg:text-left">
            JEBEL ALI HUB &nbsp;&bull;&nbsp; FCL &amp; BULK LOTS &nbsp;&bull;&nbsp; LAB-ASSAYED ORIGINS
          </p>
        </div>
      </div>
    </section>
  );
}
