export interface ProductCategoryMeta {
  name: string;
  slug: string;
  displayOrder: number;
  shortLabel: string;
  defaultCount: number;
  image: string | null;
}

export const PRODUCT_CATEGORIES: readonly ProductCategoryMeta[] = [
  {
    name: "Whole Dry Ginger",
    slug: "whole-dry-ginger",
    displayOrder: 1,
    shortLabel: "Whole Ginger",
    defaultCount: 2,
    image: "/images/product-ginger.webp",
  },
  {
    name: "Dehydrated Ginger Slices & Flakes",
    slug: "dehydrated-ginger-slices-flakes",
    displayOrder: 2,
    shortLabel: "Ginger Slices & Flakes",
    defaultCount: 5,
    image: "/images/product-ginger-slices.webp",
  },
  {
    name: "Dehydrated Onion Products",
    slug: "dehydrated-onion-products",
    displayOrder: 3,
    shortLabel: "Onion Products",
    defaultCount: 4,
    image: "/images/products/red-onion-flakes.webp",
  },
  {
    name: "Dehydrated Tomato Products",
    slug: "dehydrated-tomato-products",
    displayOrder: 4,
    shortLabel: "Tomato Products",
    defaultCount: 2,
    image: "/images/products/tomato-flakes.webp",
  },
  {
    name: "Dehydrated Garlic Products",
    slug: "dehydrated-garlic-products",
    displayOrder: 5,
    shortLabel: "Garlic Products",
    defaultCount: 2,
    image: "/images/products/garlic-flakes.webp",
  },
  {
    name: "Specialty Plant Powders",
    slug: "specialty-plant-powders",
    displayOrder: 6,
    shortLabel: "Plant Powders",
    defaultCount: 2,
    image: null,
  },
  {
    name: "Whole Spices",
    slug: "whole-spices",
    displayOrder: 7,
    shortLabel: "Whole Spices",
    defaultCount: 15,
    image: "/images/product-turmeric.webp",
  },
] as const;

export const FLAGSHIP_COMMODITY_SLUGS: readonly string[] = [
  "whole-dry-ginger-natural",
  "dehydrated-ginger-flakes-natural-hand-cut",
  "nutmeg-whole-jaiphal",
  "turmeric-fingers-whole-haldi",
] as const;

export function getCategoryBySlug(slug: string | null | undefined): ProductCategoryMeta | null {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  return PRODUCT_CATEGORIES.find((c) => c.slug === normalized) ?? null;
}

export function getCategoryByName(name: string | null | undefined): ProductCategoryMeta | null {
  if (!name) return null;
  const normalized = name.trim().toLowerCase();
  return PRODUCT_CATEGORIES.find((c) => c.name.toLowerCase() === normalized) ?? null;
}

export function getCategorySlug(name: string | null | undefined): string {
  return getCategoryByName(name)?.slug ?? "whole-spices";
}
