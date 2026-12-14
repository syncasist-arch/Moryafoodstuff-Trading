import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { resolveSiteUrl } from "@/lib/config/siteUrl";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const siteUrl = resolveSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    template: "%s | Morya Foodstuff Trading LLC",
    default:
      "Morya Foodstuff Trading LLC | Indian Spices & Dehydrated Products Supplier Dubai",
  },
  description:
    "Morya Foodstuff Trading LLC engages in commercial B2B wholesale supply of Indian whole spices, dehydrated ginger, onion, garlic, tomato, and plant powders for Dubai and the UAE.",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/images/logo.png",
    shortcut: "/images/logo.png",
    apple: "/images/logo.png",
  },
  openGraph: {
    title:
      "Morya Foodstuff Trading LLC | Indian Spices & Dehydrated Products Supplier Dubai",
    description:
      "Commercial wholesale supply of select agricultural commodities, dehydrated products, and whole spices engineered for the Dubai & UAE foodstuff sector.",
    url: siteUrl,
    siteName: "Morya Foodstuff Trading LLC",
    locale: "en_AE",
    type: "website",
    images: [
      {
        url: "/images/hero-spices.webp",
        width: 1200,
        height: 630,
        alt: "Morya Foodstuff Trading LLC — Wholesale Spices & Agricultural Commodities",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Morya Foodstuff Trading LLC | Indian Spices & Dehydrated Products Supplier Dubai",
    description:
      "Commercial wholesale supply of Indian spices and dehydrated commodities for the Dubai & UAE market.",
    images: ["/images/hero-spices.webp"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Morya Foodstuff Trading LLC",
      alternateName: ["MoryaFoodstuff", "Morya Foodstuff"],
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/images/logo.png`,
      },
      email: "info@moryafoodstuff.com",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Dubai, United Arab Emirates",
        addressLocality: "Dubai",
        addressCountry: "AE",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: "Morya Foodstuff Trading LLC",
      alternateName: ["MoryaFoodstuff", "Morya Foodstuff"],
      url: siteUrl,
      publisher: {
        "@id": `${siteUrl}/#organization`,
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable} h-full overflow-x-clip`}>
      <body className="min-h-full flex flex-col antialiased bg-[#F6F4EF] text-[#06152D] overflow-x-clip">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
