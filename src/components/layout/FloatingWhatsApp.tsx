"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";

const DEFAULT_WHATSAPP_NUMBER = "971500000000";

export function FloatingWhatsApp() {
  const pathname = usePathname();

  // Strictly hidden on admin routes
  if (pathname.startsWith("/admin")) {
    return null;
  }

  const rawNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || DEFAULT_WHATSAPP_NUMBER;
  const sanitizedNumber = rawNumber.replace(/[^0-9]/g, "");

  const inquiryMessage = encodeURIComponent(
    "Hello Morya Foodstuff Trading LLC, I am reaching out regarding a commercial wholesale commodity quotation for the UAE market."
  );

  const whatsappUrl = `https://wa.me/${sanitizedNumber}?text=${inquiryMessage}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-40 w-12 h-12 flex items-center justify-center rounded-full bg-[#2B7A30] text-white border-2 border-white/90 shadow-2xl hover:scale-105 transition-transform"
      aria-label="WhatsApp Trade Desk Concierge"
      title="WhatsApp Trade Desk"
    >
      <MessageCircle className="w-5 h-5" />
    </a>
  );
}
