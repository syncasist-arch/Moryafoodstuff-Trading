import { headers } from "next/headers";
import { createHash } from "crypto";

export async function getTrustedClientIpHash(): Promise<string> {
  const headerList = await headers();

  // Vercel platform-verified edge socket IP
  const realIp = headerList.get("x-real-ip");
  const forwardedFor = headerList.get("x-forwarded-for");

  let rawIp = "127.0.0.1";

  if (realIp && realIp.trim().length > 0) {
    rawIp = realIp.trim();
  } else if (forwardedFor && forwardedFor.trim().length > 0) {
    // In multi-hop setups, the right-most address appended by the trusted proxy is most secure
    const parts = forwardedFor.split(",").map((p) => p.trim());
    rawIp = parts[parts.length - 1] || "127.0.0.1";
  }

  const salt = process.env.CLIENT_IP_SECRET_SALT || "morya_default_ephemeral_salt_2026";
  const hash = createHash("sha256").update(`${rawIp}:${salt}`).digest("hex");

  return hash;
}
