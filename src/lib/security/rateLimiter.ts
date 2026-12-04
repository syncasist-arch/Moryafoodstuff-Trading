import { createServiceRoleClient } from "@/lib/supabase/service";
import { getTrustedClientIpHash } from "./getTrustedClientIp";

interface RateLimitOptions {
  endpoint: string;
  maxRequests?: number;
  windowSeconds?: number;
}

export async function enforceRateLimit({
  endpoint,
  maxRequests = 5,
  windowSeconds = 900, // 15 minutes default
}: RateLimitOptions): Promise<{ allowed: boolean }> {
  const ipHash = await getTrustedClientIpHash();
  const supabase = createServiceRoleClient();

  try {
    const { data: isAllowed, error } = await supabase.rpc("check_rate_limit", {
      p_ip_hash: ipHash,
      p_endpoint: endpoint,
      p_max_requests: maxRequests,
      p_window_seconds: windowSeconds,
    });

    if (error) {
      console.error("[RateLimiter] Database RPC Error:", error);
      // FAIL-CLOSED POLICY: Never silently bypass rate limiting on database errors
      throw new Error("Rate limiting service temporarily unavailable. Request blocked for security.");
    }

    if (!isAllowed) {
      throw new Error("Rate limit exceeded. Please wait a few moments before trying again.");
    }

    return { allowed: true };
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes("Rate limiting service temporarily unavailable")) {
      throw err;
    }
    console.error("[RateLimiter] Unexpected Error:", err);
    throw new Error("Rate limiting service temporarily unavailable. Request blocked for security.");
  }
}
