import Image from "next/image";

interface CommodityVisualPlaceholderProps {
  category?: string | null;
  productName?: string | null;
  variant?: "card" | "detail";
}

export function CommodityVisualPlaceholder({
  category,
  productName,
  variant = "card",
}: CommodityVisualPlaceholderProps) {
  const isDetail = variant === "detail";

  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-center text-center overflow-hidden bg-gradient-to-b from-[#06152D] via-[#091D3D] to-[#06152D] border border-[#C59B3E]/30 ${
        isDetail ? "p-8 sm:p-10" : "p-5"
      }`}
    >
      {/* Subtle ambient corner accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 border border-[#C59B3E]/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(197,155,62,0.14)_0%,transparent_65%)]"
      />

      {/* Morya Crest / Monogram */}
      <div
        className={`relative z-10 rounded-full bg-[#F6F4EF] p-0.5 border border-[#C59B3E]/70 shadow-md flex items-center justify-center overflow-hidden ${
          isDetail ? "w-20 h-20 mb-5" : "w-14 h-14 mb-3.5"
        }`}
      >
        <Image
          src="/images/logo.png"
          alt={productName ? `${productName} - Morya Crest` : "Morya Foodstuff Crest"}
          width={isDetail ? 80 : 56}
          height={isDetail ? 80 : 56}
          className="object-contain rounded-full"
        />
      </div>

      {/* Category Label */}
      <span
        className={`relative z-10 font-sans uppercase tracking-[0.18em] text-[#C59B3E] font-semibold leading-snug ${
          isDetail ? "text-[11px] max-w-xs" : "text-[9.5px] max-w-[180px]"
        }`}
      >
        {category || "Dehydrated Products & Whole Spices"}
      </span>

      {/* Fine divider */}
      <span
        aria-hidden="true"
        className="relative z-10 w-8 h-px bg-[#C59B3E]/45 my-2.5"
      />

      {/* Export Grade Designation */}
      <span
        className={`relative z-10 font-serif italic text-[#F6F4EF]/85 ${
          isDetail ? "text-base" : "text-xs"
        }`}
      >
        Export Grade Commodity
      </span>
    </div>
  );
}
