import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LazyFloatingWhatsApp } from "@/components/layout/LazyFloatingWhatsApp";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Clock, Globe } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Provenance & Corporate Profile — Morya Foodstuff Trading LLC",
  description:
    "Learn about Morya Foodstuff Trading LLC, our wholesale agricultural commodity trading focus, and our disciplined B2B procurement framework for the UAE commercial market.",
};

export default function AboutPage() {
  const steps = [
    {
      number: "I.",
      title: "Inquiry & Specification",
      description:
        "Commercial buyers submit lot requirements specifying commodity type, volume in MT or kg, packaging format, and required delivery window.",
    },
    {
      number: "II.",
      title: "Trading Desk Lot Review",
      description:
        "Our desk cross-references seasonal harvest availability, physical crop grading, and logistics feasibility for UAE commercial delivery.",
    },
    {
      number: "III.",
      title: "Formal Commercial Quotation",
      description:
        "A structured quotation with a designated reference number is issued, outlining unit pricing, delivery schedules, and payment terms.",
    },
    {
      number: "IV.",
      title: "Fulfillment & Documentation",
      description:
        "Upon contract agreement, lots are prepared with heavy-duty export packaging and accompanied by full phytosanitary and origin certificates.",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#F6F4EF]">
      <Header />
      <main className="flex-1">
        {/* Midnight Navy Top Banner */}
        <section className="bg-[#06152D] text-[#F6F4EF] py-14 sm:py-16 lg:py-20 border-b border-[#C59B3E]/25">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16">
            <div className="max-w-3xl space-y-3">
              <p className="text-[11px] uppercase tracking-[0.24em] font-semibold text-[#C59B3E]">
                Corporate Provenance &amp; Procurement Standards
              </p>
              <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-white leading-tight">
                About Morya Foodstuff Trading LLC
              </h1>
              <div className="flex items-center gap-2 pt-1">
                <span className="w-8 h-[2px] bg-[#2B7A30]" />
                <span className="w-14 h-[2px] bg-[#C59B3E]" />
              </div>
              <p className="text-sm sm:text-base text-[#F6F4EF]/80 leading-relaxed font-light max-w-2xl pt-1">
                A commercial enterprise engaged in foodstuff and spice trading dedicated to B2B wholesale operations, with Dubai and the United Arab Emirates as its primary target market.
              </p>
            </div>
          </div>
        </section>

        {/* Executive Overview & Business Philosophy */}
        <section className="py-14 sm:py-18 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 space-y-14 sm:space-y-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-7 space-y-6 bg-white border border-[#C59B3E]/35 p-7 sm:p-10 lg:p-12 rounded-none shadow-xs">
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-[0.24em] font-semibold text-[#2B7A30]">
                    Enterprise Identity
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#06152D]">
                    Reliable Supply Chains for Commercial Foodstuff
                  </h2>
                </div>

                <div className="space-y-4 text-sm sm:text-base text-[#06152D]/80 leading-relaxed">
                  <p>
                    Morya Foodstuff Trading LLC operates with a disciplined commitment to commercial foodstuff and spice trading. Our focus is specifically oriented toward the United Arab Emirates commercial and industrial food sector, serving wholesale distributors, bulk repackers, and institutional buyers.
                  </p>
                  <p>
                    International agro-commodity trade requires predictability, rigorous physical inspection, and transparent commercial communication. Rather than treating commodities as mere transactional items, we emphasize lot integrity, orderly customs compliance documentation, and clear inquiry handling.
                  </p>
                  <p>
                    Our core commodity portfolio centers on foundational wholesale spices:{" "}
                    <strong className="text-[#06152D] font-semibold">
                      Dry Whole Ginger, Dry Ginger Slices, Nutmeg, and Turmeric
                    </strong>
                    . Each commodity lot is sourced with explicit grade classification and packaged to withstand international maritime transport.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div className="bg-[#06152D] text-[#F6F4EF] p-7 sm:p-9 border border-[#C59B3E]/40 shadow-md space-y-4">
                  <div className="flex items-center space-x-2 text-[#C59B3E] text-xs font-semibold uppercase tracking-widest">
                    <Globe className="w-4 h-4 text-[#C59B3E]" />
                    <span>Primary Target Market</span>
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-white">
                    Dubai &amp; United Arab Emirates
                  </h3>
                  <p className="text-xs sm:text-sm text-[#F6F4EF]/75 leading-relaxed font-light">
                    All operations, volume structures, and documentation workflows are designed specifically to serve commercial entities within the UAE food and agricultural import sector.
                  </p>
                  <div className="pt-3 border-t border-[#C59B3E]/20 space-y-2 text-xs text-[#F6F4EF]/85">
                    <div className="flex items-center space-x-2">
                      <ShieldCheck className="w-4 h-4 text-[#2B7A30] shrink-0" />
                      <span>Commercial Import Compliance</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-[#C59B3E] shrink-0" />
                      <span>Direct Trading Desk Coordination</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-[#C59B3E]/35 p-7 shadow-xs space-y-3">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C59B3E]">
                    Procurement Channel
                  </span>
                  <h4 className="font-serif text-xl font-semibold text-[#06152D]">
                    Direct Commercial RFQ Desk
                  </h4>
                  <p className="text-xs text-[#06152D]/75 leading-relaxed">
                    We maintain a dedicated commercial review process for wholesale inquiries. Submit your line-item requirements to receive a formal commercial quotation.
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/request-quote"
                      className="inline-flex items-center text-xs font-semibold uppercase tracking-widest text-[#06152D] hover:text-[#C59B3E] transition-colors"
                    >
                      <span>Open Commercial RFQ</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1.5 text-[#C59B3E]" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Operating Principles Grid */}
            <div className="space-y-8">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <p className="text-[11px] uppercase tracking-[0.24em] font-semibold text-[#C59B3E]">
                  Disciplined Protocols
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#06152D]">
                  How We Coordinate Wholesale Transactions
                </h2>
                <p className="text-xs sm:text-sm text-[#06152D]/70">
                  Every commodity engagement follows four deterministic milestones to ensure transparency and accountability.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#C59B3E]/25 bg-white border border-[#C59B3E]/35">
                {steps.map((s, idx) => (
                  <div key={idx} className="p-6 sm:p-7 space-y-3">
                    <span className="font-serif text-3xl font-medium text-[#C59B3E]">
                      {s.number}
                    </span>
                    <h3 className="font-serif text-lg font-semibold text-[#06152D]">
                      {s.title}
                    </h3>
                    <p className="text-xs text-[#06152D]/75 leading-relaxed">
                      {s.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <LazyFloatingWhatsApp />
    </div>
  );
}
