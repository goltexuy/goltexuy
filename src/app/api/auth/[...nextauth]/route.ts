import type { NextRequest } from "next/server";
import { handlers } from "@/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export const { GET } = handlers;

export async function POST(request: NextRequest) {
  if (request.nextUrl.pathname.endsWith("/callback/credentials")) {
    const ip = getClientIp(request);
    // Stricter IP-based rate limit for credential attempts
    const rl = checkRateLimit(`auth-credentials:${ip}`, 5, 15 * 60_000); // 5 per 15 min
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSeconds);
    }
  }
  return handlers.POST(request);
}
