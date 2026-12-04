"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, Mail, ChevronRight } from "lucide-react";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMobileMenuOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { label: "COMMODITIES", href: "/products" },
    { label: "PROVENANCE", href: "/about" },
    { label: "STANDARDS", href: "/#morya-standard" },
    { label: "TRADE DESK", href: "/contact" },
  ];

  const isActive = (href: string) => {
    if (href.startsWith("/#")) return false;
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50">
      {/* ── Top Ticker: 36px Deep Midnight Navy ── */}
      <div className="bg-[#06152D] border-b border-[#C59B3E]/20 h-9 flex items-center">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center">
          <p className="text-[9px] sm:text-[11px] font-medium uppercase tracking-[0.14em] sm:tracking-[0.22em] text-[#F6F4EF]/85 text-center truncate">
            DUBAI, UAE &nbsp;&bull;&nbsp; PURE FARM TO YOUR KITCHEN &nbsp;&bull;&nbsp; B2B COMMERCIAL WHOLESALE
          </p>
        </div>
      </div>

      {/* ── Sticky Navigation Header: 72px mobile / 88px desktop ── */}
      <div
        className={`border-b transition-all duration-300 ${
          scrolled
            ? "bg-[#06152D]/95 backdrop-blur-md border-[#C59B3E]/30 shadow-2xl"
            : "bg-[#06152D]/90 backdrop-blur-sm border-[#C59B3E]/20"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[72px] lg:h-[88px]">
            {/* Left: Circular Crest Logo (56px mobile / 64px sm / 76px desktop) */}
            <Link
              href="/"
              className="flex items-center shrink-0 group focus:outline-none"
              aria-label="Morya Foodstuff Trading LLC Home"
            >
              <div className="relative w-14 h-14 sm:w-16 sm:h-16 lg:w-[76px] lg:h-[76px] rounded-full bg-white p-0.5 border border-[#C59B3E]/60 overflow-hidden shadow-md">
                <Image
                  src="/images/logo.png"
                  alt="Morya Foodstuff Trading LLC"
                  fill
                  priority
                  sizes="(max-width: 640px) 56px, (max-width: 1024px) 64px, 76px"
                  className="object-contain rounded-full"
                />
              </div>
            </Link>

            {/* Desktop Center Navigation */}
            <nav className="hidden lg:flex items-center gap-8 xl:gap-10" aria-label="Main Navigation">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative py-2 text-[12px] font-medium uppercase tracking-widest transition-colors duration-200 ${
                      active
                        ? "text-[#C59B3E]"
                        : "text-[#F6F4EF]/85 hover:text-[#C59B3E]"
                    }`}
                  >
                    {link.label}
                    {active && (
                      <span className="absolute bottom-0 left-0 right-0 h-px bg-[#C59B3E]" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Sharp Gold CTA (Desktop) + Minimalist 2-line Brass Hamburger (Mobile) */}
            <div className="flex items-center gap-3">
              <Link
                href="/request-quote"
                className="hidden lg:inline-flex items-center justify-center px-5 py-2.5 bg-[#C59B3E] text-[#06152D] hover:bg-[#D6B05A] text-[11px] font-semibold uppercase tracking-widest rounded-[2px] transition-colors"
              >
                <span>Request Allocation</span>
                <ArrowRight className="ml-2 w-3.5 h-3.5" />
              </Link>

              {/* Minimalist 2-line gold/brass Hamburger Icon (44x44px touch target) */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="lg:hidden w-11 h-11 flex flex-col items-center justify-center gap-1.5 border border-[#C59B3E]/40 rounded-[2px] bg-[#06152D]/60 hover:border-[#C59B3E] transition-colors"
                aria-label={mobileMenuOpen ? "Close Navigation Menu" : "Open Navigation Menu"}
                aria-expanded={mobileMenuOpen}
              >
                <span
                  className={`block w-5 h-[1.5px] bg-[#C59B3E] transition-transform duration-200 ${
                    mobileMenuOpen ? "translate-y-[3.75px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`block w-5 h-[1.5px] bg-[#C59B3E] transition-transform duration-200 ${
                    mobileMenuOpen ? "-translate-y-[3.75px] -rotate-45" : ""
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile Menu Drawer ── */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#06152D] border-t border-[#C59B3E]/25 px-4 pt-3 pb-6 space-y-4 shadow-2xl">
            <nav className="divide-y divide-[#C59B3E]/15" aria-label="Mobile Navigation">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between py-3.5 px-2 text-xs font-medium uppercase tracking-widest transition-colors ${
                      active ? "text-[#C59B3E]" : "text-[#F6F4EF]/85 hover:text-[#C59B3E]"
                    }`}
                  >
                    <span>{link.label}</span>
                    <ChevronRight className="w-4 h-4 text-[#C59B3E]/70" />
                  </Link>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-[#C59B3E]/20 space-y-3">
              <a
                href="mailto:info@moryafoodstuff.com"
                className="flex items-center gap-2 px-2 text-xs text-[#F6F4EF]/75 hover:text-[#C59B3E] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#C59B3E]" />
                <span>info@moryafoodstuff.com</span>
              </a>
              <Link
                href="/request-quote"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full h-12 inline-flex items-center justify-center px-5 bg-[#C59B3E] text-[#06152D] hover:bg-[#D6B05A] text-xs font-semibold uppercase tracking-widest rounded-[2px] transition-colors"
              >
                <span>Request Allocation</span>
                <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
