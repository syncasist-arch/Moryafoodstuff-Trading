import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "https://moryafoodstuff-trading.vercel.app";
  try {
    return new URL(raw).toString().replace(/\/+$/, "");
  } catch {
    return "https://moryafoodstuff-trading.vercel.app";
  }
}

const siteUrl = resolveSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    template: "%s | Morya Foodstuff Trading LLC",
    default: "Morya Foodstuff Trading LLC — Sovereign B2B Foodstuff & Spice Trading",
  },
  description:
    "Morya Foodstuff Trading LLC engages in commercial B2B foodstuff and whole spice trading with Dubai, United Arab Emirates as its primary target market.",
  icons: {
    icon: "/images/logo.png",
    shortcut: "/images/logo.png",
    apple: "/images/logo.png",
  },
  openGraph: {
    title: "Morya Foodstuff Trading LLC — B2B Foodstuff & Spice Trading",
    description:
      "Commercial wholesale supply of select agricultural commodities and whole spices engineered for the Dubai & UAE foodstuff sector.",
    url: siteUrl,
    siteName: "Morya Foodstuff Trading LLC",
    locale: "en_AE",
    type: "website",
    images: [
      {
        url: "/images/hero-spices.png",
        width: 1200,
        height: 630,
        alt: "Morya Foodstuff Trading LLC — Wholesale Spices & Agricultural Commodities",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Morya Foodstuff Trading LLC — B2B Foodstuff & Spice Trading",
    description:
      "Commercial wholesale supply of select agricultural commodities and whole spices for the Dubai & UAE market.",
    images: ["/images/hero-spices.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable} h-full overflow-x-clip`}>
      <body className="min-h-full flex flex-col antialiased bg-[#F6F4EF] text-[#06152D] overflow-x-clip">
        {children}
      </body>
    </html>
  );
}
