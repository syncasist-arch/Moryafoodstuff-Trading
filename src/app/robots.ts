import type { MetadataRoute } from "next";
import { resolveSiteUrl } from "@/lib/config/siteUrl";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = resolveSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/products", "/products/*", "/about", "/contact", "/request-quote", "/privacy"],
        disallow: ["/admin", "/admin/*", "/api", "/api/*"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
