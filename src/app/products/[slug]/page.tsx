import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LazyFloatingWhatsApp } from "@/components/layout/LazyFloatingWhatsApp";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  FileText,
  ChevronRight,
  ShieldCheck,
  Package,
  FileCheck,
} from "lucide-react";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { getCommodityImage } from "@/lib/utils/commodityImages";
import { getCategorySlug } from "@/lib/config/categories";
import { resolveSiteUrl } from "@/lib/config/siteUrl";
import { CommodityVisualPlaceholder } from "@/components/products/CommodityVisualPlaceholder";
import type { Metadata } from "next";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from("products")
      .select("slug")
      .eq("is_published", true)
      .eq("is_archived", false);

    if (!error && data) {
      return data.map((row) => ({ slug: row.slug }));
    }
  } catch (err) {
    console.error("[ProductDetailPage] generateStaticParams error:", err);
  }
  return [];
}

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const supabase = createPublicSupabaseClient();
    const { data: product } = await supabase
      .from("products")
      .select("name, slug, description, image_url, is_published, is_archived")
      .eq("slug", slug)
      .eq("is_published", true)
      .eq("is_archived", false)
      .maybeSingle();

    if (!product || !product.is_published || product.is_archived) {
      return {
        title: "Commodity Not Found",
        robots: { index: false, follow: false },
      };
    }

    const title = `${product.name} — Wholesale Specifications & Quotation`;
    const description =
      product.description ||
      `Commercial wholesale procurement and trade specifications for ${product.name} from Morya Foodstuff Trading LLC for the Dubai & UAE market.`;
    const ogImage =
      getCommodityImage(product.slug || product.name, product.image_url) ||
      "/images/hero-spices.webp";

    return {
      title,
      description,
      alternates: {
        canonical: `/products/${product.slug}`,
      },
      openGraph: {
        title,
        description,
        type: "website",
        images: [
          {
            url: ogImage,
            alt: product.name,
          },
        ],
      },
    };
  } catch {
    return {
      title: "Commodity Not Found",
      robots: { index: false, follow: false },
    };
  }
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;

  let product: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    category: string;
    image_url: string | null;
    is_published: boolean;
    is_archived: boolean;
  } | null = null;

  let relatedProducts: Array<{
    id: string;
    name: string;
    slug: string;
    category: string;
    image_url?: string | null;
  }> = [];

  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from("products")
      .select("id, name, slug, description, category, image_url, is_published, is_archived")
      .eq("slug", slug)
      .eq("is_published", true)
      .eq("is_archived", false)
      .maybeSingle();

    if (!error && data) {
      product = data;

      const { data: related } = await supabase
        .from("products")
        .select("id, name, slug, category, image_url, sort_order")
        .eq("is_published", true)
        .eq("is_archived", false)
        .neq("slug", slug)
        .order("sort_order", { ascending: true })
        .limit(12);

      if (related) {
        const sameCategory = related.filter(
          (item) => item.category === data.category
        );
        const others = related.filter(
          (item) => item.category !== data.category
        );
        relatedProducts = [...sameCategory, ...others].slice(0, 3);
      }
    }
  } catch (err) {
    console.error("[ProductDetailPage] Database error:", err);
    product = null;
  }

  // Strict Fail-Closed Security: non-existent, unpublished, or archived products return 404
  if (!product || !product.is_published || product.is_archived) {
    notFound();
  }

  const productImage = getCommodityImage(product.slug || product.name, product.image_url);

  const physicalFormat = product.name.includes("Powder")
    ? "Finely Milled Powder"
    : product.name.includes("Flakes")
      ? "Dehydrated Flakes"
      : product.name.includes("Slices")
        ? "Dehydrated Slices"
        : "Whole Dried Natural";

  const specsMatrix = [
    {
      parameter: "Commodity Classification",
      value: product.category || "Dehydrated Products & Whole Spices",
      note: "Categorized under Morya commercial wholesale export portfolio.",
    },
    {
      parameter: "Physical Format",
      value: physicalFormat,
      note: "Clean sorted and separated to minimize foreign matter.",
    },
    {
      parameter: "Preservation & Curing",
      value: "Sun-Dried / Natural Crop Standard",
      note: "Standard seasonal harvest curing for international shipping.",
    },
    {
      parameter: "Standard Export Packaging",
      value: "25kg / 50kg PP Bags or Multi-Ply Cartons",
      note: "Heavy-duty woven polypropylene with moisture barrier liner.",
    },
    {
      parameter: "Supported Trade Units",
      value: "Metric Tonnes (MT), Kilograms (kg), Cartons, Bags",
      note: "Buyer selects preferred commercial accounting unit on RFQ.",
    },
    {
      parameter: "Primary Target Market",
      value: "Dubai & United Arab Emirates (UAE)",
      note: "Available for commercial port entry and wholesale distributor review.",
    },
    {
      parameter: "Documentation Pack",
      value: "Phytosanitary, Origin, Invoice, Packing List",
      note: "Complete customs entry documentation provided upon shipment.",
    },
  ];

  const siteUrl = resolveSiteUrl();
  const absoluteProductImage = productImage
    ? /^https?:\/\//i.test(productImage)
      ? productImage
      : `${siteUrl}${productImage}`
    : `${siteUrl}/images/hero-spices.webp`;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description:
      product.description ||
      `Commercial wholesale ${product.name} (${product.category}) supplied by Morya Foodstuff Trading LLC for the Dubai and UAE market.`,
    image: absoluteProductImage,
    category: product.category,
    sku: product.slug,
    url: `${siteUrl}/products/${product.slug}`,
    brand: {
      "@type": "Brand",
      name: "Morya Foodstuff Trading LLC",
    },
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F6F4EF]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Header />

      {/* Midnight Navy Architectural Header Banner */}
      <section className="bg-[#06152D] text-[#F6F4EF] py-10 sm:py-14 border-b border-[#C59B3E]/25">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 space-y-4">
          <nav className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#F6F4EF]/65" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-[#C59B3E] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#C59B3E]/50" />
            <Link href="/products" className="hover:text-[#C59B3E] transition-colors">
              Commodities
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#C59B3E]/50" />
            <Link
              href={`/products?category=${encodeURIComponent(getCategorySlug(product.category))}`}
              className="hover:text-[#C59B3E] transition-colors"
            >
              {product.category}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#C59B3E]/50" />
            <span className="text-[#C59B3E] font-medium">{product.name}</span>
          </nav>

          <div className="space-y-2">
            <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.24em] font-semibold text-[#C59B3E]">
              Commercial Grade Specifications
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white">
              {product.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#F6F4EF]/75 max-w-2xl leading-relaxed font-light">
              Wholesale agricultural commodity supply for Dubai &amp; UAE commercial distributors, processors, and bulk buyers.
            </p>
          </div>
        </div>
      </section>

      <main className="flex-1 py-10 sm:py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 space-y-10 sm:space-y-12">
          {/* Commodity Primary Showcase Card */}
          <div className="bg-white border border-[#C59B3E]/35 rounded-none overflow-hidden shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Studio Specimen Frame */}
              <div className="lg:col-span-5 bg-white border-b lg:border-b-0 lg:border-r border-[#C59B3E]/25 p-6 sm:p-10 flex flex-col items-center justify-center text-center relative">
                <div className="absolute top-4 left-4 z-10">
                  <span className="text-[10px] font-semibold tracking-widest uppercase text-[#06152D] bg-[#ECE7DC] px-2.5 py-1 border border-[#C59B3E]/30">
                    {product.category}
                  </span>
                </div>

                <div className="relative aspect-square w-full max-w-[340px] my-4 flex items-center justify-center">
                  {productImage ? (
                    <Image
                      src={productImage}
                      alt={product.name}
                      fill
                      sizes="(max-width: 1024px) 90vw, 340px"
                      className="object-contain p-2"
                    />
                  ) : (
                    <CommodityVisualPlaceholder
                      category={product.category}
                      productName={product.name}
                      variant="detail"
                    />
                  )}
                </div>

                <div className="w-full pt-4 border-t border-[#C59B3E]/20 flex items-center justify-around text-center text-xs text-[#06152D]/70">
                  <div>
                    <span className="block font-semibold text-[#06152D] text-sm">UAE</span>
                    <span className="text-[10px] uppercase tracking-wider text-[#06152D]/55">Target Market</span>
                  </div>
                  <div className="w-px h-8 bg-[#C59B3E]/25" />
                  <div>
                    <span className="block font-semibold text-[#06152D] text-sm">Wholesale</span>
                    <span className="text-[10px] uppercase tracking-wider text-[#06152D]/55">Trade Basis</span>
                  </div>
                  <div className="w-px h-8 bg-[#C59B3E]/25" />
                  <div>
                    <span className="block font-semibold text-[#06152D] text-sm">Lot Graded</span>
                    <span className="text-[10px] uppercase tracking-wider text-[#06152D]/55">Inspection</span>
                  </div>
                </div>
              </div>

              {/* Right Commercial Overview & Action */}
              <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#2B7A30]">
                      Trade Overview
                    </p>
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#06152D] mt-1">
                      {product.name} Commercial Supply
                    </h2>
                  </div>

                  <p className="text-sm sm:text-base text-[#06152D]/80 leading-relaxed font-normal">
                    {product.description ||
                      `Commercial wholesale lot supply for ${product.name}. Available for formal line-item quotation with containerized maritime freight scheduling and documentation for UAE port entry.`}
                  </p>

                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#06152D]/80">
                    <div className="flex items-center space-x-2">
                      <ShieldCheck className="w-4 h-4 text-[#2B7A30] shrink-0" />
                      <span>Commercial Grade Consistency</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Package className="w-4 h-4 text-[#C59B3E] shrink-0" />
                      <span>Standard Heavy-Duty Bags</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <FileCheck className="w-4 h-4 text-[#2B7A30] shrink-0" />
                      <span>Export Documentation Pack</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <ShieldCheck className="w-4 h-4 text-[#C59B3E] shrink-0" />
                      <span>UAE Commercial Wholesale</span>
                    </div>
                  </div>
                </div>

                {/* Primary RFQ Action */}
                <div className="pt-4 border-t border-[#C59B3E]/20 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Link
                    href={`/request-quote?product=${encodeURIComponent(product.slug)}`}
                    className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-[2px] text-xs font-semibold uppercase tracking-widest bg-[#C59B3E] text-[#06152D] hover:bg-[#D6B05A] transition-colors"
                  >
                    <FileText className="mr-2 w-4 h-4" />
                    <span>Request Quote for This Commodity</span>
                  </Link>

                  <Link
                    href="/products"
                    className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3.5 rounded-[2px] text-xs font-semibold uppercase tracking-widest text-[#06152D] hover:bg-[#ECE7DC] border border-[#06152D]/25 transition-colors"
                  >
                    <ArrowLeft className="mr-2 w-4 h-4" />
                    <span>All Commodities</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Technical Specifications Matrix */}
          <div className="bg-white border border-[#C59B3E]/35 rounded-none p-6 sm:p-10 shadow-xs space-y-6">
            <div className="border-b border-[#C59B3E]/25 pb-4">
              <h2 className="font-serif text-2xl font-semibold text-[#06152D]">
                Wholesale Trade Parameters
              </h2>
              <p className="text-xs text-[#06152D]/65 mt-1">
                Standard baseline parameters for commercial B2B procurement and contracting.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#C59B3E]/25 text-[11px] uppercase tracking-wider text-[#06152D]/70 bg-[#ECE7DC]/70">
                    <th className="py-3 px-4 font-semibold">Parameter</th>
                    <th className="py-3 px-4 font-semibold">Specification</th>
                    <th className="py-3 px-4 font-semibold hidden md:table-cell">Trade Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C59B3E]/15">
                  {specsMatrix.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#F6F4EF]/60 transition-colors">
                      <td className="py-3.5 px-4 font-medium text-[#06152D]">{row.parameter}</td>
                      <td className="py-3.5 px-4 text-[#06152D] font-semibold">{row.value}</td>
                      <td className="py-3.5 px-4 text-[#06152D]/70 text-xs hidden md:table-cell">
                        {row.note}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Allied Commodities Grid */}
          {relatedProducts.length > 0 && (
            <div className="space-y-6 pt-4">
              <h3 className="font-serif text-2xl font-semibold text-[#06152D]">
                Allied Commercial Commodities
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {relatedProducts.map((rel) => {
                  const relImg = getCommodityImage(rel.slug || rel.name, rel.image_url);
                  return (
                    <Link
                      key={rel.slug}
                      href={`/products/${rel.slug}`}
                      className="bg-[#06152D] border border-[#C59B3E]/35 p-2.5 rounded-none hover:border-[#C59B3E] transition-colors group flex flex-col justify-between"
                    >
                      <div className="relative bg-white aspect-square w-full flex items-center justify-center overflow-hidden border border-[#C59B3E]/20">
                        {relImg ? (
                          <Image
                            src={relImg}
                            alt={rel.name}
                            fill
                            sizes="(max-width: 640px) 100vw, 33vw"
                            className="object-contain p-3"
                          />
                        ) : (
                          <CommodityVisualPlaceholder
                            category={rel.category}
                            productName={rel.name}
                            variant="card"
                          />
                        )}
                      </div>
                      <div className="pt-3 pb-1 px-2 flex items-center justify-between">
                        <span className="font-serif text-base font-medium text-[#F6F4EF] group-hover:text-[#C59B3E] transition-colors">
                          {rel.name}
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#C59B3E]" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
      <LazyFloatingWhatsApp />
    </div>
  );
}
