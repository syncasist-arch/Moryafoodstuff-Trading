import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getCommodityImage } from "@/lib/utils/commodityImages";

interface CatalogueCommodity {
  id: string;
  name: string;
  slug: string;
  image: string;
}

const STRICT_FOUR_COMMODITIES: CatalogueCommodity[] = [
  {
    id: "11111111-1111-1111-1111-111111111101",
    name: "Dry Whole Ginger",
    slug: "dry-whole-ginger",
    image: "/images/product-ginger.png",
  },
  {
    id: "11111111-1111-1111-1111-111111111102",
    name: "Dry Ginger Slices",
    slug: "dry-ginger-slices",
    image: "/images/product-ginger-slices.png",
  },
  {
    id: "11111111-1111-1111-1111-111111111103",
    name: "Nutmeg",
    slug: "nutmeg",
    image: "/images/product-nutmeg.png",
  },
  {
    id: "11111111-1111-1111-1111-111111111104",
    name: "Turmeric",
    slug: "turmeric",
    image: "/images/product-turmeric.png",
  },
];

export async function CoreProducts() {
  let commodities = STRICT_FOUR_COMMODITIES;

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("products")
      .select("id, name, slug, image_url")
      .eq("is_published", true)
      .eq("is_archived", false)
      .order("sort_order", { ascending: true })
      .limit(4);

    if (!error && data && data.length === 4) {
      commodities = data.map((item) => ({
        id: item.id,
        name: item.name,
        slug: item.slug,
        image: getCommodityImage(item.slug || item.name, item.image_url),
      }));
    }
  } catch {
    commodities = STRICT_FOUR_COMMODITIES;
  }

  return (
    <section className="bg-[#ECE7DC] py-16 sm:py-20 lg:py-24 px-4 sm:px-8 lg:px-16 border-b border-[#C59B3E]/20">
      <div className="max-w-7xl mx-auto">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14 space-y-2">
          <p className="font-serif italic text-lg sm:text-xl text-[#C59B3E] inline-block border-b border-[#C59B3E]/40 pb-0.5">
            Curated
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#06152D] tracking-tight">
            Export Catalogue
          </h2>
        </div>

        {/* Strict 4-Card Portrait Grid (aspect-[3/4]) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {commodities.map((item) => (
            <Link
              key={item.slug}
              href={`/products/${item.slug}`}
              className="group aspect-[3/4] bg-[#06152D] border border-[#C59B3E]/35 focus:outline-none focus:border-[#C59B3E] hover:border-[#C59B3E] transition-colors flex flex-col justify-between overflow-hidden rounded-none"
            >
              {/* Crisp Matted Ivory/White Studio Bowl Container */}
              <div className="relative flex-1 bg-white m-2.5 mb-0 p-4 flex items-center justify-center border border-[#C59B3E]/20 overflow-hidden">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 22vw"
                  className="object-contain p-3"
                />
              </div>

              {/* Deep Navy Footer Label Bar */}
              <div className="px-5 py-4 bg-[#06152D] border-t border-[#C59B3E]/25 flex items-center justify-between gap-3">
                <span className="font-serif text-lg sm:text-xl font-medium text-[#F6F4EF] group-hover:text-[#C59B3E] transition-colors">
                  {item.name}
                </span>
                <ArrowRight className="w-4 h-4 text-[#C59B3E] group-hover:text-[#2B7A30] shrink-0 transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
