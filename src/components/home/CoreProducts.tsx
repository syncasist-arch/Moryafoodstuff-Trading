import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { PRODUCT_CATEGORIES } from "@/lib/config/categories";
import { CommodityVisualPlaceholder } from "@/components/products/CommodityVisualPlaceholder";

export async function CoreProducts() {
  // Query live counts of published, non-archived commodities per category
  const liveCounts = new Map<string, number>();
  let totalPublished = 0;

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("products")
      .select("category")
      .eq("is_published", true)
      .eq("is_archived", false);

    if (!error && data && data.length > 0) {
      totalPublished = data.length;
      for (const row of data) {
        const key = (row.category || "").trim().toLowerCase();
        liveCounts.set(key, (liveCounts.get(key) ?? 0) + 1);
      }
    }
  } catch (err) {
    console.error("[CoreProducts] Failed to load category counts:", err);
  }

  const displayTotal = totalPublished > 0 ? totalPublished : 32;

  return (
    <section className="bg-[#ECE7DC] py-16 sm:py-20 lg:py-24 px-4 sm:px-8 lg:px-16 border-b border-[#C59B3E]/20">
      <div className="max-w-7xl mx-auto">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14 space-y-2">
          <p className="font-serif italic text-lg sm:text-xl text-[#C59B3E] inline-block border-b border-[#C59B3E]/40 pb-0.5">
            Dehydrated Products &amp; Whole Spices
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#06152D] tracking-tight">
            Export Catalogue
          </h2>
          <p className="text-xs sm:text-sm text-[#06152D]/70 pt-1">
            7 Specialized Export Categories &bull; {displayTotal} Commercial Commodities
          </p>
        </div>

        {/* 7-Category Showcase Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PRODUCT_CATEGORIES.map((category) => {
            const count =
              totalPublished > 0
                ? liveCounts.get(category.name.toLowerCase()) ?? category.defaultCount
                : category.defaultCount;

            return (
              <Link
                key={category.slug}
                href={`/products?category=${encodeURIComponent(category.slug)}`}
                className="group aspect-[3/4] bg-[#06152D] border border-[#C59B3E]/35 focus:outline-none focus:border-[#C59B3E] hover:border-[#C59B3E] transition-colors flex flex-col justify-between overflow-hidden rounded-none"
              >
                {/* Crisp Matted White Studio Bowl Container + Commodity Count Badge */}
                <div className="relative flex-1 bg-white m-2.5 mb-0 p-4 flex items-center justify-center border border-[#C59B3E]/20 overflow-hidden">
                  <div className="absolute top-2.5 left-2.5 z-20">
                    <span className="inline-block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#06152D] bg-[#ECE7DC] border border-[#C59B3E]/35 px-2.5 py-1">
                      {count} {count === 1 ? "Commodity" : "Commodities"}
                    </span>
                  </div>

                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 22vw"
                      className="object-contain p-5 pt-8"
                    />
                  ) : (
                    <div className="w-full h-full pt-6">
                      <CommodityVisualPlaceholder
                        category={category.name}
                        productName={category.name}
                        variant="card"
                      />
                    </div>
                  )}
                </div>

                {/* Deep Navy Footer Label Bar */}
                <div className="px-5 py-4 bg-[#06152D] border-t border-[#C59B3E]/25 flex items-center justify-between gap-3">
                  <span className="font-serif text-lg sm:text-xl font-medium text-[#F6F4EF] group-hover:text-[#C59B3E] transition-colors leading-snug">
                    {category.name}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#C59B3E] group-hover:text-[#2B7A30] shrink-0 transition-colors" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* View All 32 Commodities CTA */}
        <div className="mt-10 sm:mt-12 text-center">
          <Link
            href="/products"
            className="btn-gold-sheen w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-[2px] text-xs font-semibold uppercase tracking-[0.18em] text-[#06152D] transition-all"
          >
            <span>View All {displayTotal} Commodities</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
