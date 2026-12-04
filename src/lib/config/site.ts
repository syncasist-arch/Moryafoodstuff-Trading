export const siteConfig = {
  name: "Morya Foodstuff Trading LLC",
  shortName: "Morya Foodstuff",
  description:
    "Commercial B2B foodstuff and spice trading enterprise with the United Arab Emirates as its primary target market.",
  tagline: "Commercial Foodstuff & Spice Trading — Target Market: UAE",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://your-domain-placeholder.com",
  contact: {
    // Note: Pending client confirmation of official telephone and physical address.
    // Online inquiry form is the primary communication channel.
    inquiryNotice:
      "All commercial inquiries and quote requests are processed by our trading desk via our official inquiry form.",
    emailPlaceholder: "inquiries@your-domain-placeholder.com",
  },
  // Confirmed 4 initial products with deterministic identifiers
  initialProducts: [
    {
      id: "11111111-1111-1111-1111-111111111101",
      name: "Dry Whole Ginger",
      slug: "dry-whole-ginger",
      category: "Spices & Foodstuff",
      description: "Dry Whole Ginger.",
    },
    {
      id: "11111111-1111-1111-1111-111111111102",
      name: "Dry Ginger Slices",
      slug: "dry-ginger-slices",
      category: "Spices & Foodstuff",
      description: "Dry Ginger Slices.",
    },
    {
      id: "11111111-1111-1111-1111-111111111103",
      name: "Nutmeg",
      slug: "nutmeg",
      category: "Spices & Foodstuff",
      description: "Nutmeg.",
    },
    {
      id: "11111111-1111-1111-1111-111111111104",
      name: "Turmeric",
      slug: "turmeric",
      category: "Spices & Foodstuff",
      description: "Turmeric.",
    },
  ],
  allowedUnits: ["MT", "kg", "cartons", "bags", "other"] as const,
};

export type SiteConfig = typeof siteConfig;
