import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LazyFloatingWhatsApp } from "@/components/layout/LazyFloatingWhatsApp";
import { ContactForm } from "@/components/forms/ContactForm";
import { siteConfig } from "@/lib/config/site";
import { Mail, Clock, FileText, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Trade Desk — Commercial Inquiries",
  description:
    "Direct commercial communications channel for Morya Foodstuff Trading LLC. Submit trade inquiries, partnership requests, or administrative questions.",
};

export default function ContactPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F6F4EF]">
      <Header />
      <main className="flex-1">
        {/* Midnight Navy Architectural Header Banner */}
        <section className="bg-[#06152D] text-[#F6F4EF] py-14 sm:py-16 lg:py-20 border-b border-[#C59B3E]/25">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 text-center space-y-3">
            <p className="text-[11px] uppercase tracking-[0.24em] font-semibold text-[#C59B3E]">
              Commercial Communications &bull; Dubai &amp; UAE Market
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-white">
              Contact Our Trading Desk
            </h1>
            <div className="flex items-center justify-center gap-2 pt-1">
              <span className="w-8 h-[2px] bg-[#2B7A30]" />
              <span className="w-14 h-[2px] bg-[#C59B3E]" />
            </div>
            <p className="text-sm sm:text-base text-[#F6F4EF]/80 max-w-xl mx-auto leading-relaxed font-light pt-1">
              For wholesale inquiries, container lot specifications, or commercial partnership discussions with our UAE commercial desk.
            </p>
          </div>
        </section>

        {/* Content Section in Travertine Sandstone */}
        <section className="py-12 sm:py-16 lg:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Left Operational Notices */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-[#C59B3E]/35 p-8 shadow-xs space-y-4">
                  <div className="w-12 h-12 border border-[#C59B3E]/30 bg-[#06152D]/5 flex items-center justify-center text-[#06152D]">
                    <Mail className="w-5 h-5" />
                  </div>
                  <h2 className="font-serif text-xl font-semibold text-[#06152D]">
                    Official Trade Desk
                  </h2>
                  <p className="text-xs sm:text-sm text-[#06152D]/75 leading-relaxed">
                    {siteConfig.contact.inquiryNotice}
                  </p>
                  <div className="pt-3 border-t border-[#C59B3E]/20">
                    <span className="text-[11px] uppercase tracking-wider text-[#06152D]/55 font-semibold block">
                      Desk Email
                    </span>
                    <a
                      href="mailto:info@moryafoodstuff.com"
                      className="text-sm font-semibold text-[#06152D] hover:text-[#C59B3E] transition-colors"
                    >
                      info@moryafoodstuff.com
                    </a>
                  </div>
                </div>

                <div className="bg-white border border-[#C59B3E]/35 p-8 shadow-xs space-y-4">
                  <div className="w-12 h-12 border border-[#C59B3E]/30 bg-[#2B7A30]/10 flex items-center justify-center text-[#2B7A30]">
                    <Clock className="w-5 h-5" />
                  </div>
                  <h2 className="font-serif text-xl font-semibold text-[#06152D]">
                    Response Timelines
                  </h2>
                  <p className="text-xs sm:text-sm text-[#06152D]/75 leading-relaxed">
                    All formal inquiries submitted through this form are logged and reviewed by our commercial desk within 24 to 48 business hours.
                  </p>
                </div>

                <div className="bg-[#06152D] text-[#F6F4EF] p-8 border border-[#C59B3E]/40 shadow-md space-y-4">
                  <div className="w-10 h-10 border border-[#C59B3E]/30 bg-[#F6F4EF]/10 flex items-center justify-center text-[#C59B3E]">
                    <FileText className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-white">
                    Need a Line-Item Quotation?
                  </h3>
                  <p className="text-xs text-[#F6F4EF]/75 leading-relaxed font-light">
                    If you already have specific volume requirements, commodity grades, or trade unit preferences, use our multi-commodity RFQ builder.
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/request-quote"
                      className="inline-flex items-center text-xs font-semibold uppercase tracking-widest text-[#C59B3E] hover:text-[#D6B05A] transition-colors"
                    >
                      <span>Open Commercial RFQ Form</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Right Contact Form */}
              <div className="lg:col-span-7 bg-white border border-[#C59B3E]/35 p-8 sm:p-10 shadow-xs">
                <div className="mb-6 pb-4 border-b border-[#C59B3E]/20">
                  <h2 className="font-serif text-2xl font-semibold text-[#06152D]">
                    Send a Commercial Message
                  </h2>
                  <p className="text-xs text-[#06152D]/65 mt-1">
                    Fill out the fields below. A commercial representative will review your message.
                  </p>
                </div>
                <ContactForm />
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
