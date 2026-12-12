import { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LazyFloatingWhatsApp } from "@/components/layout/LazyFloatingWhatsApp";
import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import {
  ProductsCatalogueClient,
  type PublicCatalogueProduct,
} from "@/components/products/ProductsCatalogueClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dehydrated Products & Whole Spices Catalogue",
  description:
    "Explore our complete B2B portfolio of 32 export-grade dehydrated vegetables, plant powders, and whole spices across 7 categories for the UAE wholesale market.",
};

export const revalidate = 3600;

export default async function ProductsPage() {
  let products: PublicCatalogueProduct[] = [];

  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from("products")
      .select("id, name, slug, description, category, sort_order, image_url")
      .eq("is_published", true)
      .eq("is_archived", false)
      .order("sort_order", { ascending: true });

    if (!error && data) {
      products = data;
    }
  } catch (err) {
    console.error("[ProductsPage] Failed to fetch published products:", err);
    products = [];
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F6F4EF]">
      <Header />
      <main className="flex-1">
        {/* Midnight Navy Architectural Header Banner */}
        <section className="bg-[#06152D] text-[#F6F4EF] py-14 sm:py-16 lg:py-20 border-b border-[#C59B3E]/25">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16">
            <div className="max-w-3xl space-y-3">
              <p className="text-[11px] uppercase tracking-[0.24em] font-semibold text-[#C59B3E]">
                Dehydrated Products &amp; Whole Spices &bull; UAE Target Market
              </p>
              <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-white leading-tight">
                Export Commodity Catalogue
              </h1>
              <div className="flex items-center gap-2 pt-1">
                <span className="w-8 h-[2px] bg-[#2B7A30]" />
                <span className="w-14 h-[2px] bg-[#C59B3E]" />
              </div>
              <p className="text-sm sm:text-base text-[#F6F4EF]/80 leading-relaxed font-light max-w-2xl pt-1">
                Browse 32 commercial agricultural commodities across 7 export categories, structured for formal B2B quotation and bulk container allocation.
              </p>
            </div>
          </div>
        </section>

        {/* Product Grid / Empty State */}
        <section className="py-10 sm:py-14 lg:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16">
            {products.length === 0 ? (
              <div className="bg-white border border-[#C59B3E]/35 p-10 sm:p-16 rounded-none text-center max-w-xl mx-auto space-y-5 shadow-xs">
                <div className="w-14 h-14 border border-[#C59B3E]/30 bg-[#06152D]/5 flex items-center justify-center text-[#06152D] mx-auto">
                  <Layers className="w-7 h-7" />
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#06152D]">
                  Catalogue Update Notice
                </h2>
                <p className="text-sm text-[#06152D]/75 leading-relaxed">
                  No commodities are currently listed for direct online review. Our trading desk
                  processes inquiries for dehydrated products and whole spices on a custom lot basis.
                </p>
                <div className="pt-2">
                  <Link
                    href="/request-quote"
                    className="inline-flex items-center px-6 py-3 rounded-[2px] text-xs font-semibold uppercase tracking-widest bg-[#C59B3E] text-[#06152D] hover:bg-[#D6B05A] transition-colors"
                  >
                    <span>Submit Commercial Inquiry</span>
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </div>
              </div>
            ) : (
              <Suspense
                fallback={
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div
                        key={i}
                        className="bg-white border border-[#C59B3E]/25 aspect-[3/4] animate-pulse"
                      />
                    ))}
                  </div>
                }
              >
                <ProductsCatalogueClient products={products} />
              </Suspense>
            )}

            {/* Custom Commodity Notice */}
            <div className="mt-14 sm:mt-16 bg-[#06152D] text-[#F6F4EF] p-6 sm:p-10 border border-[#C59B3E]/40 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-1.5 text-center md:text-left">
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C59B3E]">
                  Custom Trade Requests
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-white">
                  Looking for a custom grade or container allocation?
                </h3>
                <p className="text-xs sm:text-sm text-[#F6F4EF]/75 max-w-2xl leading-relaxed">
                  Specify volume in Metric Tonnes or Kilograms, 25kg PP Bags or Cartons, and delivery port in our formal quotation builder.
                </p>
              </div>
              <Link
                href="/request-quote"
                className="w-full md:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-[2px] text-xs font-semibold uppercase tracking-widest bg-[#C59B3E] text-[#06152D] hover:bg-[#D6B05A] transition-colors shrink-0"
              >
                <span>Request Custom Quote</span>
                <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <LazyFloatingWhatsApp />
    </div>
  );
}
