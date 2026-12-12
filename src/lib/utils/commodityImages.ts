export const SLUG_TO_STUDIO_IMAGE: Readonly<Record<string, string>> = {
  // Category 1: Whole Dry Ginger
  "whole-dry-ginger-natural": "/images/product-ginger.png",
  "whole-dry-ginger-sulphur-treated": "/images/product-ginger.png",

  // Category 2: Dehydrated Ginger Slices & Flakes
  "dehydrated-ginger-flakes-natural-hand-cut": "/images/product-ginger-slices.png",
  "dehydrated-ginger-flakes-sulphur-treated-hand-cut": "/images/product-ginger-slices.png",
  "dehydrated-ginger-flakes-natural-machine-cut": "/images/product-ginger-slices.png",
  "dehydrated-ginger-flakes-sulphur-treated-machine-cut": "/images/product-ginger-slices.png",
  "ginger-powder": "/images/products/ginger-powder.png",

  // Category 3: Dehydrated Onion Products
  "red-onion-flakes": "/images/products/red-onion-flakes.png",
  "red-onion-powder": "/images/products/red-onion-powder.png",

  // Category 4: Dehydrated Tomato Products
  "dehydrated-tomato-flakes-quarter-cut": "/images/products/tomato-flakes.png",

  // Category 5: Dehydrated Garlic Products
  "garlic-flakes": "/images/products/garlic-flakes.png",
  "garlic-powder": "/images/products/garlic-powder.png",

  // Category 7: Whole Spices
  "red-chilli-whole-dried": "/images/products/red-chilli.png",
  "cumin-seeds-jeera": "/images/products/cumin-seeds.png",
  "mustard-seeds": "/images/products/mustard-seeds.png",
  "nutmeg-whole-jaiphal": "/images/product-nutmeg.png",
  "fenugreek-seeds-methi": "/images/products/fenugreek-seeds.png",
  "cloves-whole-laung": "/images/products/cloves.png",
  "green-cardamom-elaichi": "/images/products/green-cardamom.png",
  "black-cardamom-badi-elaichi": "/images/products/black-cardamom.png",
  "turmeric-fingers-whole-haldi": "/images/product-turmeric.png",
};

/**
 * Resolves a product visual asset:
 * 1. Always prioritizes admin-uploaded Supabase Storage `image_url`.
 * 2. Maps each verified commodity slug explicitly to its exact local studio PNG.
 * 3. Never falls back to ginger for a non-ginger product; returns `null` so UI
 *    renders the branded `CommodityVisualPlaceholder` with zero broken image links.
 */
export function getCommodityImage(
  slugOrName: string,
  imageUrl?: string | null
): string | null {
  if (imageUrl && imageUrl.trim().length > 0) {
    return imageUrl.trim();
  }

  const normalized = (slugOrName || "").toLowerCase().trim();
  return SLUG_TO_STUDIO_IMAGE[normalized] ?? null;
}
