import Image from "next/image";

export function AboutBand() {
  const stats = [
    { value: "32", label: "Export Commodities" },
    { value: "100%", label: "Batch Tested" },
    { value: "24h", label: "Trade Desk" },
  ];

  return (
    <section className="bg-[#F6F4EF] py-16 sm:py-20 lg:py-24 px-4 sm:px-8 lg:px-16 border-b border-[#C59B3E]/20">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* Left Column: Museum-Grade Straight Documentary Photos (No Tilts, No Overlaps) */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div className="bg-white p-2 border border-[#C59B3E]/40 shadow-md rounded-none">
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#ECE7DC]">
                  <Image
                    src="/images/about-harvest.webp"
                    alt="Agricultural spice harvesting and primary origin inspection"
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="pt-2.5 pb-1 px-1 flex items-center justify-between border-t border-[#C59B3E]/20 mt-2">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#06152D]/80">
                    Origin Harvest
                  </span>
                  <span className="text-[10px] font-serif italic text-[#C59B3E]">
                    Fig. I
                  </span>
                </div>
              </div>

              <div className="bg-white p-2 border border-[#C59B3E]/40 shadow-md rounded-none">
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#ECE7DC]">
                  <Image
                    src="/images/about-sorting.webp"
                    alt="Documentary sorting and grading of whole spice lots"
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="pt-2.5 pb-1 px-1 flex items-center justify-between border-t border-[#C59B3E]/20 mt-2">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#06152D]/80">
                    Lot Grading
                  </span>
                  <span className="text-[10px] font-serif italic text-[#C59B3E]">
                    Fig. II
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Provenance Copy & Sovereign Metrics */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-4">
              <p className="text-[11px] uppercase tracking-[0.24em] font-semibold text-[#2B7A30]">
                Provenance &amp; Heritage
              </p>

              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#06152D] leading-[1.12]">
                Disciplined Origin Sourcing
                <br />
                for the UAE Foodstuff Sector
              </h2>

              {/* Dual-tone signature underline rule */}
              <div className="flex items-center gap-2 pt-1">
                <span className="w-10 h-[2px] bg-[#2B7A30]" />
                <span className="w-16 h-[2px] bg-[#C59B3E]" />
              </div>
            </div>

            <p className="font-serif italic text-lg sm:text-xl text-[#06152D]/90 leading-snug">
              Pure farm provenance structured for disciplined commercial procurement.
            </p>

            <div className="space-y-4 text-sm sm:text-base text-[#06152D]/80 leading-relaxed font-normal">
              <p>
                Morya Foodstuff Trading LLC bridges direct agricultural origin networks with the commercial demands of wholesalers, distributors, and food processors across Dubai and the United Arab Emirates.
              </p>
              <p>
                Every commodity lot—from whole and sliced ginger to whole nutmeg and high-curcumin turmeric—undergoes disciplined sorting, moisture-controlled export packing, and lot-by-lot commercial verification prior to dispatch.
              </p>
            </div>

            {/* Bottom Stats Grid (2x2 mobile, inline 3-col desktop) */}
            <div className="pt-6 border-t border-[#C59B3E]/25 grid grid-cols-2 sm:grid-cols-3 gap-6">
              {stats.map((stat, idx) => (
                <div
                  key={stat.label}
                  className={idx === 2 ? "col-span-2 sm:col-span-1" : ""}
                >
                  <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#C59B3E] leading-none">
                    {stat.value}
                  </p>
                  <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] font-semibold text-[#06152D]/80 mt-2">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
