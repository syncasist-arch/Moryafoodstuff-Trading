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

export const metadata: Metadata = {
  title: {
    template: "%s | Morya Foodstuff Trading LLC",
    default: "Morya Foodstuff Trading LLC — Sovereign B2B Foodstuff & Spice Trading",
  },
  description:
    "Morya Foodstuff Trading LLC engages in commercial B2B foodstuff and spice trading with Dubai, United Arab Emirates as its primary target market.",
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
