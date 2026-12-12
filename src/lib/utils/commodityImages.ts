export const SLUG_TO_STUDIO_IMAGE: Readonly<Record<string, string>> = {
  // Category 1: Whole Dry Ginger
  "whole-dry-ginger-natural": "/images/product-ginger.webp",
  "whole-dry-ginger-sulphur-treated": "/images/product-ginger.webp",

  // Category 2: Dehydrated Ginger Slices & Flakes
  "dehydrated-ginger-flakes-natural-hand-cut": "/images/product-ginger-slices.webp",
  "dehydrated-ginger-flakes-sulphur-treated-hand-cut": "/images/product-ginger-slices.webp",
  "dehydrated-ginger-flakes-natural-machine-cut": "/images/product-ginger-slices.webp",
  "dehydrated-ginger-flakes-sulphur-treated-machine-cut": "/images/product-ginger-slices.webp",
  "ginger-powder": "/images/products/ginger-powder.webp",

  // Category 3: Dehydrated Onion Products
  "red-onion-flakes": "/images/products/red-onion-flakes.webp",
  "red-onion-powder": "/images/products/red-onion-powder.webp",

  // Category 4: Dehydrated Tomato Products
  "dehydrated-tomato-flakes-quarter-cut": "/images/products/tomato-flakes.webp",

  // Category 5: Dehydrated Garlic Products
  "garlic-flakes": "/images/products/garlic-flakes.webp",
  "garlic-powder": "/images/products/garlic-powder.webp",

  // Category 7: Whole Spices
  "red-chilli-whole-dried": "/images/products/red-chilli.webp",
  "cumin-seeds-jeera": "/images/products/cumin-seeds.webp",
  "mustard-seeds": "/images/products/mustard-seeds.webp",
  "nutmeg-whole-jaiphal": "/images/product-nutmeg.webp",
  "fenugreek-seeds-methi": "/images/products/fenugreek-seeds.webp",
  "cloves-whole-laung": "/images/products/cloves.webp",
  "green-cardamom-elaichi": "/images/products/green-cardamom.webp",
  "black-cardamom-badi-elaichi": "/images/products/black-cardamom.webp",
  "turmeric-fingers-whole-haldi": "/images/product-turmeric.webp",
};

/**
 * Resolves a product visual asset:
 * 1. Always prioritizes admin-uploaded Supabase Storage `https://` `image_url`.
 * 2. Maps each verified commodity slug explicitly to its compressed `.webp` studio bowl asset
 *    (even if a DB row still holds a legacy `/images/...png` seed path).
 * 3. Never falls back to ginger for a non-ginger product; returns `null` for unphotographed items.
 */
export function getCommodityImage(
  slugOrName: string,
  imageUrl?: string | null
): string | null {
  const trimmedUrl = imageUrl?.trim();
  if (trimmedUrl && /^https?:\/\//i.test(trimmedUrl)) {
    return trimmedUrl;
  }

  const normalized = (slugOrName || "").toLowerCase().trim();
  if (SLUG_TO_STUDIO_IMAGE[normalized]) {
    return SLUG_TO_STUDIO_IMAGE[normalized];
  }

  if (trimmedUrl && trimmedUrl.length > 0) {
    return trimmedUrl.endsWith(".png")
      ? trimmedUrl.replace(/\.png$/i, ".webp")
      : trimmedUrl;
  }

  return null;
}
