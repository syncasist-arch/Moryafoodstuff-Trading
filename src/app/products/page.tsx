import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import Link from "next/link";
import Image from "next/image";
import { FileText, ArrowRight, CheckCircle2, Layers } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getCommodityImage } from "@/lib/utils/commodityImages";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Commercial Commodity Catalogue — Spices & Foodstuff",
  description:
    "Explore our core portfolio of wholesale agricultural commodities and whole spices available for commercial B2B quotation for the UAE market.",
};

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  let products: Array<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
    category: string;
    sort_order: number;
    image_url?: string | null;
  }> = [];

  try {
    const supabase = await createServerSupabaseClient();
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
                Curated Export Portfolio &bull; UAE Target Market
              </p>
              <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-white leading-tight">
                Agricultural Commodities &amp; Spices
              </h1>
              <div className="flex items-center gap-2 pt-1">
                <span className="w-8 h-[2px] bg-[#2B7A30]" />
                <span className="w-14 h-[2px] bg-[#C59B3E]" />
              </div>
              <p className="text-sm sm:text-base text-[#F6F4EF]/80 leading-relaxed font-light max-w-2xl pt-1">
                Wholesale commodities structured for formal B2B quotation, containerized shipments, and UAE commercial port delivery.
              </p>
            </div>
          </div>
        </section>

        {/* Product Grid / Empty State */}
        <section className="py-12 sm:py-16 lg:py-20">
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
                  processes inquiries for whole and sliced spices on a custom lot basis.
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {products.map((product) => {
                  const imageSrc = getCommodityImage(product.slug || product.name, product.image_url);
                  return (
                    <div
                      key={product.slug}
                      className="bg-white border border-[#C59B3E]/35 rounded-none overflow-hidden flex flex-col justify-between hover:border-[#C59B3E] transition-colors group"
                    >
                      {/* Visual Studio Specimen Frame */}
                      <div className="relative bg-white aspect-square w-full p-4 flex items-center justify-center border-b border-[#C59B3E]/25 overflow-hidden">
                        <div className="absolute top-3 left-3 z-10">
                          <span className="text-[10px] font-semibold tracking-widest uppercase text-[#06152D] bg-[#ECE7DC] px-2.5 py-0.5 border border-[#C59B3E]/30">
                            {product.category}
                          </span>
                        </div>
                        <Image
                          src={imageSrc}
                          alt={product.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-contain p-4"
                        />
                      </div>

                      {/* Content & Specs Snapshot */}
                      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2.5">
                          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#06152D] group-hover:text-[#C59B3E] transition-colors">
                            {product.name}
                          </h2>
                          <p className="text-xs text-[#06152D]/75 leading-relaxed line-clamp-2">
                            {product.description ||
                              "Commercial grade agricultural commodity for bulk procurement and container shipment."}
                          </p>

                          <div className="pt-2 text-[11px] text-[#06152D]/70 space-y-1.5 border-t border-[#C59B3E]/20">
                            <div className="flex items-center space-x-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#2B7A30] shrink-0" />
                              <span>Supported: MT, kg, Cartons, Bags</span>
                            </div>
                            <div className="flex items-center space-x-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#2B7A30] shrink-0" />
                              <span>Packaging: Heavy-duty PP / Export Cartons</span>
                            </div>
                          </div>
                        </div>

                        {/* Dual Action Buttons */}
                        <div className="pt-3 border-t border-[#C59B3E]/20 flex items-center gap-2">
                          <Link
                            href={`/products/${product.slug}`}
                            className="flex-1 text-center py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider rounded-[2px] border border-[#06152D]/25 text-[#06152D] hover:bg-[#ECE7DC] transition-colors"
                          >
                            Specs
                          </Link>
                          <Link
                            href={`/request-quote?product=${encodeURIComponent(product.name)}`}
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
                  Specify volume in Metric Tonnes or Kilograms, export packaging preferences, and delivery port in our formal quotation builder.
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
      <FloatingWhatsApp />
    </div>
  );
}
