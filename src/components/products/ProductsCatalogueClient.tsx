"use client";

import { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { FileText, Search, X, Layers } from "lucide-react";
import {
  PRODUCT_CATEGORIES,
  getCategoryBySlug,
} from "@/lib/config/categories";
import { getCommodityImage } from "@/lib/utils/commodityImages";
import { CommodityVisualPlaceholder } from "@/components/products/CommodityVisualPlaceholder";

export interface PublicCatalogueProduct {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string;
  sort_order: number;
  image_url?: string | null;
}

interface ProductsCatalogueClientProps {
  products: PublicCatalogueProduct[];
}

export function ProductsCatalogueClient({
  products,
}: ProductsCatalogueClientProps) {
  const searchParams = useSearchParams();
  const urlCategorySlug = searchParams.get("category");
  const matchedInitial = getCategoryBySlug(urlCategorySlug);
  const resolvedInitialCategory = matchedInitial ? matchedInitial.name : "ALL";

  const [prevUrlCategory, setPrevUrlCategory] = useState(resolvedInitialCategory);
  const [selectedCategory, setSelectedCategory] = useState<string>(resolvedInitialCategory);
  if (prevUrlCategory !== resolvedInitialCategory) {
    setPrevUrlCategory(resolvedInitialCategory);
    setSelectedCategory(resolvedInitialCategory);
  }
  const [searchQuery, setSearchQuery] = useState("");

  // Count products per official category
  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const cat of PRODUCT_CATEGORIES) {
      counts.set(cat.name, 0);
    }
    for (const p of products) {
      counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory =
        selectedCategory === "ALL" ||
        p.category.toLowerCase() === selectedCategory.toLowerCase();
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        (p.description?.toLowerCase().includes(query) ?? false)
      );
    });
  }, [products, selectedCategory, searchQuery]);

  // Group filtered commodities cleanly under the 7 official Category Section Headings
  const categorySections = useMemo(() => {
    const orderedSections: Array<{
      slug: string;
      name: string;
      items: PublicCatalogueProduct[];
    }> = [];

    for (const cat of PRODUCT_CATEGORIES) {
      const matching = filteredProducts.filter(
        (p) => p.category.toLowerCase() === cat.name.toLowerCase()
      );
      if (matching.length > 0) {
        orderedSections.push({
          slug: cat.slug,
          name: cat.name,
          items: matching,
        });
      }
    }

    // Include any custom admin-created categories outside the 7 defaults
    const knownNames = new Set(
      PRODUCT_CATEGORIES.map((c) => c.name.toLowerCase())
    );
    const otherItems = filteredProducts.filter(
      (p) => !knownNames.has(p.category.toLowerCase())
    );
    if (otherItems.length > 0) {
      orderedSections.push({
        slug: "additional-commodities",
        name: "Additional Commodities",
        items: otherItems,
      });
    }

    return orderedSections;
  }, [filteredProducts]);

  const handleCategoryChange = (categoryName: string, categorySlug?: string) => {
    setSelectedCategory(categoryName);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (categoryName === "ALL" || !categorySlug) {
        url.searchParams.delete("category");
      } else {
        url.searchParams.set("category", categorySlug);
      }
      window.history.replaceState({}, "", url.toString());
    }
  };

  return (
    <div className="space-y-10">
      {/* Sticky Filter & Search Bar (solid opaque surface, zero backdrop-blur repaint) */}
      <div className="sticky top-[108px] lg:top-[124px] z-30 bg-white/[0.98] border border-[#C59B3E]/35 p-4 sm:p-5 space-y-3.5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          {/* Live Search Input */}
          <div className="relative w-full lg:w-80 shrink-0">
            <Search className="w-4 h-4 text-[#06152D]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search spices, onion, garlic, ginger..."
              aria-label="Search commodities by name or category"
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-[#F6F4EF]/60 border border-[#C59B3E]/35 text-[#06152D] placeholder:text-[#06152D]/45 rounded-none focus:outline-none focus:border-[#06152D]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#06152D]/50 hover:text-[#06152D]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="text-xs font-medium text-[#06152D]/70 flex items-center justify-between lg:justify-end gap-3">
            <span>
              Showing <strong className="text-[#06152D]">{filteredProducts.length}</strong> of{" "}
              <strong className="text-[#06152D]">{products.length}</strong> export commodities
            </span>
            {(selectedCategory !== "ALL" || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  handleCategoryChange("ALL");
                  setSearchQuery("");
                }}
                className="text-[11px] uppercase tracking-wider font-semibold text-[#C59B3E] hover:text-[#06152D] underline underline-offset-4"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Horizontally Scrollable 7-Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Commodity categories"
          className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "ALL"}
            onClick={() => handleCategoryChange("ALL")}
            className={`shrink-0 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider border transition-colors min-h-[40px] ${
              selectedCategory === "ALL"
                ? "bg-[#06152D] text-[#F6F4EF] border-[#06152D]"
                : "bg-[#F6F4EF] text-[#06152D]/80 border-[#C59B3E]/35 hover:border-[#06152D]"
            }`}
          >
            All ({products.length})
          </button>

          {PRODUCT_CATEGORIES.map((cat) => {
            const count = categoryCounts.get(cat.name) ?? 0;
            const isActive =
              selectedCategory.toLowerCase() === cat.name.toLowerCase();
            return (
              <button
                key={cat.slug}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleCategoryChange(cat.name, cat.slug)}
                className={`shrink-0 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider border transition-colors min-h-[40px] ${
                  isActive
                    ? "bg-[#06152D] text-[#F6F4EF] border-[#06152D]"
                    : "bg-[#F6F4EF] text-[#06152D]/80 border-[#C59B3E]/35 hover:border-[#06152D]"
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Sections or Empty Search State */}
      {categorySections.length === 0 ? (
        <div className="bg-white border border-[#C59B3E]/35 p-10 text-center max-w-lg mx-auto space-y-4">
          <Layers className="w-7 h-7 text-[#06152D]/50 mx-auto" />
          <h2 className="font-serif text-2xl font-semibold text-[#06152D]">
            No Matching Commodities
          </h2>
          <p className="text-xs text-[#06152D]/70 leading-relaxed">
            Try clearing your search term or switching back to all commodity categories.
          </p>
          <button
            type="button"
            onClick={() => {
              handleCategoryChange("ALL");
              setSearchQuery("");
            }}
            className="inline-flex items-center px-5 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#06152D] text-[#F6F4EF] hover:bg-[#0E264D] transition-colors"
          >
            View All {products.length} Commodities
          </button>
        </div>
      ) : (
        <div className="space-y-14">
          {categorySections.map((section) => (
            <section
              key={section.slug}
              aria-labelledby={`cat-heading-${section.slug}`}
              className="space-y-6"
            >
              {/* Category Section Heading */}
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#C59B3E]/30">
                <div className="flex items-center gap-3">
                  <h2
                    id={`cat-heading-${section.slug}`}
                    className="font-serif text-2xl sm:text-3xl font-semibold text-[#06152D]"
                  >
                    {section.name}
                  </h2>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-[#06152D] bg-[#ECE7DC] border border-[#C59B3E]/35 px-2.5 py-0.5">
                    {section.items.length}
                  </span>
                </div>
                {selectedCategory === "ALL" && (
                  <button
                    type="button"
                    onClick={() => handleCategoryChange(section.name, section.slug)}
                    className="text-[11px] font-semibold uppercase tracking-widest text-[#C59B3E] hover:text-[#06152D] transition-colors"
                  >
                    Filter Category &rarr;
                  </button>
                )}
              </div>

              {/* Crisp Product Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
                {section.items.map((product) => {
                  const imageSrc = getCommodityImage(
                    product.slug || product.name,
                    product.image_url
                  );
                  return (
                    <div
                      key={product.slug}
                      className="bg-white border border-[#C59B3E]/35 rounded-none overflow-hidden flex flex-col justify-between hover:border-[#C59B3E] transition-colors group"
                    >
                      {/* Square White Studio Image */}
                      <Link
                        href={`/products/${product.slug}`}
                        className="relative bg-white aspect-square w-full p-4 flex items-center justify-center border-b border-[#C59B3E]/20 overflow-hidden"
                      >
                        {imageSrc ? (
                          <Image
                            src={imageSrc}
                            alt={product.name}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                            className="object-contain p-5"
                          />
                        ) : (
                          <CommodityVisualPlaceholder
                            category={product.category}
                            productName={product.name}
                            variant="card"
                          />
                        )}
                      </Link>

                      {/* Scannable Card Body */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#C59B3E] truncate">
                            {product.category}
                          </p>
                          <Link href={`/products/${product.slug}`} className="block">
                            <h3 className="font-serif text-xl font-semibold text-[#06152D] group-hover:text-[#C59B3E] transition-colors leading-snug">
                              {product.name}
                            </h3>
                          </Link>
                          <p className="text-xs text-[#06152D]/70 leading-relaxed line-clamp-2">
                            {product.description ||
                              "Export-grade Indian agricultural commodity for bulk UAE wholesale trade."}
                          </p>
                        </div>

                        {/* Compact Specs & Quote Actions */}
                        <div className="pt-3 border-t border-[#C59B3E]/20 flex items-center gap-2">
                          <Link
                            href={`/products/${product.slug}`}
                            className="flex-1 text-center py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider rounded-[2px] border border-[#06152D]/25 text-[#06152D] hover:bg-[#ECE7DC] transition-colors"
                          >
                            Specs
                          </Link>
                          <Link
                            href={`/request-quote?product=${encodeURIComponent(product.slug)}`}
                            className="flex-1 inline-flex items-center justify-center py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider rounded-[2px] bg-[#06152D] text-[#F6F4EF] hover:bg-[#0E264D] transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5 mr-1 text-[#C59B3E]" />
                            <span>Quote</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
