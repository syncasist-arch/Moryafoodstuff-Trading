import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LazyFloatingWhatsApp } from "@/components/layout/LazyFloatingWhatsApp";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Data handling and confidentiality notice for Morya Foodstuff Trading LLC.",
};

export default function PrivacyPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F6F4EF]">
      <Header />
      <main className="flex-1">
        <section className="bg-[#06152D] text-[#F6F4EF] py-12 sm:py-16 border-b border-[#C59B3E]/25">
          <div className="max-w-4xl mx-auto px-4 sm:px-8 space-y-2">
            <p className="text-[11px] uppercase tracking-[0.24em] font-semibold text-[#C59B3E]">
              Legal &amp; Confidentiality
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
              Privacy Notice &amp; Commercial Data Handling
            </h1>
            <p className="text-xs text-[#F6F4EF]/65 pt-1">
              Last updated: November 2026
            </p>
          </div>
        </section>

        <div className="py-12 sm:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-8">
            <div className="bg-white border border-[#C59B3E]/35 p-8 sm:p-12 shadow-xs space-y-8">
              <section className="space-y-3 text-sm text-[#06152D]/80 leading-relaxed">
                <h2 className="font-serif text-xl font-semibold text-[#06152D]">
                  1. Scope of Information Collected
                </h2>
                <p>
                  Morya Foodstuff Trading LLC collects commercial information strictly necessary to process formal B2B commodity quotations and inquiries. This data includes corporate names, authorized contact person names, corporate email addresses, telephone numbers, country of operation, and product specifications.
                </p>
              </section>

              <section className="space-y-3 text-sm text-[#06152D]/80 leading-relaxed">
                <h2 className="font-serif text-xl font-semibold text-[#06152D]">
                  2. Purpose of Processing
                </h2>
                <p>
                  All submitted commercial information is used exclusively for evaluating commodity availability, generating quotation terms, and communicating with authorized business representatives regarding commercial transactions. We do not sell or monetize client data to third parties.
                </p>
              </section>

              <section className="space-y-3 text-sm text-[#06152D]/80 leading-relaxed">
                <h2 className="font-serif text-xl font-semibold text-[#06152D]">
                  3. Confidentiality and Security Standards
                </h2>
                <p>
                  Data submitted through our quotation portal is stored in encrypted database clusters featuring strict Row Level Security (RLS) policies. Access is restricted to authorized trading desk administrators with authenticated session credentials.
                </p>
              </section>

              <section className="space-y-3 text-sm text-[#06152D]/80 leading-relaxed">
                <h2 className="font-serif text-xl font-semibold text-[#06152D]">
                  4. Data Retention &amp; Erasure Requests
                </h2>
                <p>
                  Commercial records are retained for a standard operational period of up to 24 months to support ongoing procurement cycles. Entities wishing to review, update, or purge their commercial contact details may contact our administration via the official communication form.
                </p>
              </section>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <LazyFloatingWhatsApp />
    </div>
  );
}
