import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin } from "lucide-react";
import { PRODUCT_CATEGORIES } from "@/lib/config/categories";

export function Footer() {
  return (
    <footer className="bg-[#050E1F] text-[#F6F4EF] border-t border-[#C59B3E]/20 pt-14 sm:pt-16 pb-24 sm:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-[#C59B3E]/15">
          {/* Col 1: Circular Brand Crest & Overview */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white p-0.5 border border-[#C59B3E]/50 overflow-hidden shrink-0">
                <Image
                  src="/images/logo.png"
                  alt="Morya Foodstuff Trading LLC"
                  fill
                  sizes="(max-width: 640px) 80px, 96px"
                  className="object-contain rounded-full"
                />
              </div>
              <div>
                <p className="font-serif text-lg font-semibold tracking-wide text-[#F6F4EF]">
                  Morya Foodstuff Trading LLC
                </p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#C59B3E] mt-0.5">
                  Pure Farm To Your Kitchen
                </p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-[#F6F4EF]/70 leading-relaxed max-w-sm">
              Sovereign B2B trading house supplying foundational whole and sliced agricultural spices to the Dubai and UAE commercial foodstuff sector.
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#C59B3E]">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#F6F4EF]/75">
              <li>
                <Link href="/" className="hover:text-[#C59B3E] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#C59B3E] transition-colors">
                  Provenance &amp; About
                </Link>
              </li>
              <li>
                <Link href="/#morya-standard" className="hover:text-[#C59B3E] transition-colors">
                  The Morya Standard
                </Link>
              </li>
              <li>
                <Link href="/request-quote" className="hover:text-[#C59B3E] transition-colors">
                  Request Allocation
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#C59B3E] transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Commodity Categories */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#C59B3E]">
              Commodities
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-[#F6F4EF]/75">
              <li>
                <Link
                  href="/products"
                  className="text-[#C59B3E] hover:text-[#F6F4EF] transition-colors font-medium"
                >
                  All 32 Commodities &rarr;
                </Link>
              </li>
              {PRODUCT_CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/products?category=${encodeURIComponent(cat.slug)}`}
                    className="hover:text-[#C59B3E] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Contact UAE Desk */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#C59B3E]">
              Contact UAE Desk
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm text-[#F6F4EF]/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C59B3E] shrink-0 mt-0.5" />
                <span>Dubai, United Arab Emirates</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C59B3E] shrink-0" />
                <a
                  href="mailto:info@moryafoodstuff.com"
                  className="hover:text-[#C59B3E] transition-colors break-all"
                >
                  info@moryafoodstuff.com
                </a>
              </li>
              <li className="text-[11px] uppercase tracking-wider text-[#2B7A30] font-semibold pt-1">
                B2B Commercial Wholesale Only
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#F6F4EF]/50 gap-4">
          <p>&copy; {new Date().getFullYear()} Morya Foodstuff Trading LLC. All rights reserved.</p>
          <div className="flex items-center gap-6 text-[11px] uppercase tracking-wider">
            <Link href="/privacy" className="hover:text-[#C59B3E] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/contact" className="hover:text-[#C59B3E] transition-colors">
              Terms of Inquiry
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
