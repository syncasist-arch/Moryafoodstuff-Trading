"use client";

import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ArrowLeft, RotateCw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-[#F6F4EF]">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-16 sm:py-24">
        <div className="max-w-lg w-full bg-[#06152D] text-[#F6F4EF] border border-[#C59B3E]/40 p-8 sm:p-12 text-center shadow-2xl space-y-6">
          <p className="text-[11px] uppercase tracking-[0.24em] font-semibold text-[#C59B3E]">
            Temporary Service Interruption
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
            Unable to Load Request
          </h1>
          <div className="flex items-center justify-center gap-2">
            <span className="w-8 h-[2px] bg-[#2B7A30]" />
            <span className="w-12 h-[2px] bg-[#C59B3E]" />
          </div>
          <p className="text-sm text-[#F6F4EF]/75 leading-relaxed font-light">
            An unexpected interruption occurred while loading this page. Please retry or return to the main commercial portal.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="btn-gold-sheen w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[#06152D] rounded-[2px] cursor-pointer"
            >
              <RotateCw className="w-4 h-4 mr-2" />
              <span>Try Again</span>
            </button>
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-[#C59B3E]/50 text-[#F6F4EF] hover:border-[#C59B3E] hover:text-[#C59B3E] text-xs font-semibold uppercase tracking-widest rounded-[2px] transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              <span>Return Home</span>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
