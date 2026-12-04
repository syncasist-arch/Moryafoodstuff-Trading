export const COMMODITY_STUDIO_IMAGES: Record<string, string> = {
  "dry-ginger-slices": "/images/product-ginger-slices.png",
  "dry-whole-ginger": "/images/product-ginger.png",
  "nutmeg": "/images/product-nutmeg.png",
  "turmeric": "/images/product-turmeric.png",
};

export function getCommodityImage(slugOrName: string, imageUrl?: string | null): string {
  if (imageUrl && imageUrl.trim().length > 0) {
    return imageUrl;
  }
  const normalized = (slugOrName || "").toLowerCase().trim();
  // Check "slices" before "ginger" so dry-ginger-slices never falls back to whole ginger
  if (normalized.includes("slice")) {
    return COMMODITY_STUDIO_IMAGES["dry-ginger-slices"];
  }
  if (normalized.includes("ginger")) {
    return COMMODITY_STUDIO_IMAGES["dry-whole-ginger"];
  }
  if (normalized.includes("nutmeg")) {
    return COMMODITY_STUDIO_IMAGES["nutmeg"];
  }
  if (normalized.includes("turmeric")) {
    return COMMODITY_STUDIO_IMAGES["turmeric"];
  }
  return COMMODITY_STUDIO_IMAGES["dry-whole-ginger"];
}
