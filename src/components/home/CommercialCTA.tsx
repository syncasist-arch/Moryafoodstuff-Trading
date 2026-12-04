import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function CommercialCTA() {
  return (
    <section className="bg-[#F6F4EF] py-16 sm:py-20 lg:py-24 px-4 sm:px-8 lg:px-16">
      <div className="max-w-6xl mx-auto">
        {/* Rounded Sovereign Navy Card with Double Hairline Border */}
        <div className="relative bg-[#06152D] rounded-xl border border-[#C59B3E]/30 ring-1 ring-inset ring-white/10 px-6 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20 overflow-hidden shadow-2xl">
          {/* Full-Bleed Maritime Trade-Route SVG Map (Arabian Peninsula + Indian Subcontinent) */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1000 400"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="goldRouteGrad" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="#2B7A30" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#C59B3E" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#D9B45A" stopOpacity="1" />
              </linearGradient>
              <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Subtle Latitude/Longitude Graticule */}
            <path
              d="M 430 75 Q 680 95 960 65"
              stroke="#C59B3E"
              strokeWidth="0.6"
              strokeOpacity="0.14"
            />
            <path
              d="M 410 195 Q 690 215 975 180"
              stroke="#C59B3E"
              strokeWidth="0.6"
              strokeOpacity="0.14"
            />
            <path
              d="M 440 315 Q 710 300 960 325"
              stroke="#C59B3E"
              strokeWidth="0.6"
              strokeOpacity="0.14"
            />

            {/* Arabian Peninsula Landmass Silhouette (UAE / Dubai on Right-Center) */}
            <path
              d="M 470 55 L 545 48 L 585 88 L 620 120 L 668 158 L 650 185 L 665 215 L 615 268 L 540 288 L 495 250 L 478 182 L 455 120 Z"
              fill="#0D254A"
              stroke="#C59B3E"
              strokeOpacity="0.15"
              strokeWidth="1"
            />

            {/* Iranian / Makran Coast Contour */}
            <path
              d="M 605 55 L 690 48 L 768 78 L 790 125 L 718 135 L 655 110 Z"
              fill="#0D254A"
              fillOpacity="0.55"
              stroke="#C59B3E"
              strokeOpacity="0.12"
              strokeWidth="0.8"
            />

            {/* Indian Subcontinent Landmass Silhouette (Right Edge) */}
            <path
              d="M 795 95 L 895 72 L 965 110 L 975 215 L 915 320 L 895 352 L 875 335 L 855 265 L 835 205 L 802 182 L 818 152 L 788 132 Z"
              fill="#0D254A"
              stroke="#C59B3E"
              strokeOpacity="0.15"
              strokeWidth="1"
            />

            {/* 3 Curved Maritime Shipping Arcs: Mundra, Nhava Sheva, Kochi -> Dubai / Jebel Ali */}
            <path
              d="M 806 168 Q 730 118 648 164"
              stroke="url(#goldRouteGrad)"
              strokeWidth="1.25"
              strokeDasharray="4 4"
              fill="none"
            />
            <path
              d="M 840 220 Q 738 155 648 164"
              stroke="url(#goldRouteGrad)"
              strokeWidth="1.25"
              strokeDasharray="4 4"
              fill="none"
            />
            <path
              d="M 874 306 Q 742 268 648 164"
              stroke="url(#goldRouteGrad)"
              strokeWidth="1.25"
              strokeDasharray="4 4"
              fill="none"
            />

            {/* Indian Origin Port Nodes (Mundra, Nhava Sheva, Kochi) */}
            <circle cx="806" cy="168" r="3.2" fill="#2B7A30" filter="url(#softGlow)" />
            <circle cx="840" cy="220" r="3.5" fill="#2B7A30" filter="url(#softGlow)" />
            <circle cx="874" cy="306" r="3.2" fill="#2B7A30" filter="url(#softGlow)" />
            <circle
              cx="840"
              cy="220"
              r="9"
              stroke="#C59B3E"
              strokeWidth="0.9"
              className="animate-pulse-node"
            />

            {/* Dubai / Jebel Ali Hub Node */}
            <circle cx="648" cy="164" r="4.5" fill="#C59B3E" filter="url(#softGlow)" />
            <circle
              cx="648"
              cy="164"
              r="11"
              stroke="#C59B3E"
              strokeWidth="1"
              className="animate-pulse-node"
            />

            {/* Crisp Map Labels */}
            <text
              x="648"
              y="144"
              textAnchor="middle"
              fill="#F6F4EF"
              fillOpacity="0.7"
              fontSize="8.5"
              fontWeight="600"
              letterSpacing="1.6"
            >
              DUBAI / JEBEL ALI
            </text>
            <text
              x="895"
              y="224"
              textAnchor="middle"
              fill="#F6F4EF"
              fillOpacity="0.7"
              fontSize="8.5"
              fontWeight="600"
              letterSpacing="1.8"
            >
              INDIA
            </text>
          </svg>

          <div className="relative z-10 max-w-2xl space-y-5 sm:space-y-6">
            <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.24em] font-semibold text-[#C59B3E]">
              Partner With Us
            </p>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-semibold text-[#F6F4EF] leading-[1.15]">
              Pure Farm to Your Kitchen &mdash; Partner With Our Dubai Trading Desk
            </h2>

            {/* Signature dual-tone rule */}
            <div className="flex items-center gap-2">
              <span className="w-8 h-[2px] bg-[#2B7A30]" />
              <span className="w-12 h-[2px] bg-[#C59B3E]" />
            </div>

            <p className="font-serif italic text-base sm:text-lg text-[#C59B3E]">
              Initiate a commercial inquiry for bulk procurement
            </p>

            {/* Stacked on mobile, inline on desktop */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4">
              <Link
                href="/request-quote"
                className="btn-gold-sheen w-full sm:w-auto h-12 inline-flex items-center justify-center px-7 text-[#06152D] text-xs font-semibold uppercase tracking-widest rounded-[2px] transition-all"
              >
                <span className="relative z-10 inline-flex items-center">
                  <span>Request Formal Quotation</span>
                  <ArrowRight className="ml-2 w-4 h-4" />
                </span>
              </Link>
              <Link
                href="/contact"
                className="w-full sm:w-auto h-12 inline-flex items-center justify-center px-7 border border-[#C59B3E]/55 text-[#F6F4EF] hover:border-[#C59B3E] hover:bg-[#C59B3E]/15 text-xs font-semibold uppercase tracking-widest rounded-[2px] transition-colors bg-white/[0.04]"
              >
                Contact Trade Desk
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
