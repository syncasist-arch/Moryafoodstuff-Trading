export const CANONICAL_SITE_URL = "https://www.moryafoodstuff.com";

/**
 * Resolves the canonical production site URL without trailing slash or `.vercel.app` fallback.
 * Normalizes apex `moryafoodstuff.com` to the `www` canonical host.
 */
export function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return CANONICAL_SITE_URL;

  try {
    const parsed = new URL(raw);
    if (parsed.hostname.endsWith(".vercel.app")) {
      return CANONICAL_SITE_URL;
    }
    if (parsed.hostname === "moryafoodstuff.com") {
      parsed.hostname = "www.moryafoodstuff.com";
    }
    return parsed.origin;
  } catch {
    return CANONICAL_SITE_URL;
  }
}
