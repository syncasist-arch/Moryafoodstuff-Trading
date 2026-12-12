import { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LazyFloatingWhatsApp } from "@/components/layout/LazyFloatingWhatsApp";
import { QuotationForm, type QuotationProductOption } from "@/components/forms/QuotationForm";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { ShieldCheck, CheckCircle2, Clock } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Request Allocation — Multi-Commodity RFQ",
  description:
    "Submit a formal multi-commodity quotation request to Morya Foodstuff Trading LLC for wholesale agricultural commodities with the UAE as primary target market.",
};

export const revalidate = 3600;

export default async function RequestQuotePage() {
  let availableProducts: QuotationProductOption[] = [];

  const hasSupabaseConfig =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (hasSupabaseConfig) {
    try {
      const supabase = createPublicSupabaseClient();
      const { data: dbProducts, error } = await supabase
        .from("products")
        .select("id, name, slug, category")
        .eq("is_published", true)
        .eq("is_archived", false)
        .order("sort_order", { ascending: true });

      if (!error && dbProducts) {
        availableProducts = dbProducts as QuotationProductOption[];
      }
    } catch (err) {
      console.error("[RequestQuotePage] Failed to fetch published products:", err);
      availableProducts = [];
    }
  } else {
    availableProducts = [];
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F6F4EF]">
      <Header />
      <main className="flex-1">
        {/* Midnight Navy Architectural Header Banner */}
        <section className="bg-[#06152D] text-[#F6F4EF] py-14 sm:py-16 lg:py-20 border-b border-[#C59B3E]/25">
          <div className="max-w-4xl mx-auto px-4 sm:px-8 text-center space-y-3">
            <p className="text-[11px] uppercase tracking-[0.24em] font-semibold text-[#C59B3E]">
              Commercial Quotation Desk &bull; UAE Market
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-white">
              Request Formal Allocation
            </h1>
            <div className="flex items-center justify-center gap-2 pt-1">
              <span className="w-8 h-[2px] bg-[#2B7A30]" />
              <span className="w-14 h-[2px] bg-[#C59B3E]" />
            </div>
            <p className="text-sm sm:text-base text-[#F6F4EF]/80 max-w-xl mx-auto leading-relaxed font-light pt-1">
              Specify your required agricultural commodities, volume in MT or kg, packaging preferences, and delivery timeline for formal trading desk review.
            </p>
          </div>
        </section>

        {/* Form Body in Travertine Sandstone */}
        <div className="py-12 sm:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-8 space-y-8">
            <div className="bg-white border border-[#C59B3E]/35 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#06152D]/80">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-[#C59B3E] shrink-0" />
                <span>Deterministic Reference Tracking</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-[#2B7A30] shrink-0" />
                <span>Transparent Unit Economics</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-[#C59B3E] shrink-0" />
                <span>24–48 Business Hour Response</span>
              </div>
            </div>

            <div className="bg-white border border-[#C59B3E]/35 p-6 sm:p-10 shadow-xs">
              <Suspense
                fallback={
                  <div className="space-y-4 animate-pulse">
                    <div className="h-10 bg-[#ECE7DC]" />
                    <div className="h-10 bg-[#ECE7DC]" />
                    <div className="h-24 bg-[#ECE7DC]" />
                  </div>
                }
              >
                <QuotationForm availableProducts={availableProducts} />
              </Suspense>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <LazyFloatingWhatsApp />
    </div>
  );
}
