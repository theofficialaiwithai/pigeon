import { NextResponse } from "next/server";
import { generateTeaser, UpstreamFailure } from "@/lead-magnet/lib/generate-teaser";
import { LIMITS, validateRequest } from "@/lead-magnet/lib/limits";
import { checkRateLimit, formatWait, refundRateLimit } from "@/lead-magnet/lib/rate-limit";

const NO_STORE = { "Cache-Control": "no-store" };

function fail(error: string, status: number, extra: Record<string, string> = {}) {
  return NextResponse.json({ error }, { status, headers: { ...NO_STORE, ...extra } });
}

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (process.env.TRY_ENABLED !== "1") {
    return fail("The free try-out isn't open yet. Please check back soon.", 503);
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return fail("The free try-out isn't available right now.", 503);
  }
  if (!sameOrigin(req)) {
    return fail("Forbidden.", 403);
  }

  const raw = await req.text().catch(() => "");
  if (raw.length > LIMITS.maxBodyBytes) {
    return fail("That's too much text. Try shorter emails.", 413);
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail("Invalid request.", 400);
  }

  // Hidden form field that real visitors never fill in.
  if (typeof (body as { website?: unknown } | null)?.website === "string" && (body as { website: string }).website) {
    return fail("Invalid request.", 400);
  }

  const parsed = validateRequest(body);
  if (!parsed.ok) return fail(parsed.error, 400);

  const ip = clientIp(req);
  const limit = checkRateLimit(ip);
  if (!limit.ok) {
    const message =
      limit.reason === "global"
        ? "Lots of people are trying Pigeon today. Please come back tomorrow, or sign up to write without limits."
        : `You've used your free tries for now. Try again in ${formatWait(limit.retryAfterSec)}, or sign up to write without limits.`;
    return fail(message, 429, { "Retry-After": String(limit.retryAfterSec) });
  }

  try {
    const result = await generateTeaser(parsed.value);
    return NextResponse.json(result, { headers: NO_STORE });
  } catch (err) {
    // Refund only on an allowlisted non-billed failure; everything else counts as used.
    if (err instanceof UpstreamFailure) refundRateLimit(ip);
    console.error("[try] generation failed:", err instanceof Error ? err.message : "unknown error");
    return fail("Something went wrong writing your email. Please try again.", 502);
  }
}
