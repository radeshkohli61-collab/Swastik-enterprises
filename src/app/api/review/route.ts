import { NextRequest, NextResponse } from "next/server";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 30;
const CACHE_TTL_MS = 5 * 60_000;
const MAX_RATE_MAP_SIZE = 2000;

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
let cachedPayload: { data: unknown; expiresAt: number } | null = null;

const noStoreHeaders = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

function pruneExpiredRateLimits(now: number) {
  if (rateLimitMap.size <= MAX_RATE_MAP_SIZE) return;
  for (const [key, val] of rateLimitMap.entries()) {
    if (val.resetAt <= now) {
      rateLimitMap.delete(key);
    }
  }
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  pruneExpiredRateLimits(now);

  const entry = rateLimitMap.get(ip);
  if (!entry || entry.resetAt <= now) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }

  entry.count += 1;
  return false;
}

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: noStoreHeaders },
    );
  }

  const now = Date.now();
  if (cachedPayload && cachedPayload.expiresAt > now) {
    return NextResponse.json(cachedPayload.data, { headers: noStoreHeaders });
  }

  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;

  if (!apiKey || !placeId) {
    console.error("Google Reviews environment variables missing");
    return NextResponse.json(
      { error: "Reviews service unavailable" },
      { status: 503, headers: noStoreHeaders },
    );
  }

  try {
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(
      placeId,
    )}&fields=name,rating,user_ratings_total,reviews&key=${encodeURIComponent(apiKey)}`;

    const upstreamRes = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (!upstreamRes.ok) {
      console.error("Google Places HTTP error:", upstreamRes.status);
      return NextResponse.json(
        { error: "Unable to load reviews at this time" },
        { status: 502, headers: noStoreHeaders },
      );
    }

    const upstreamJson = await upstreamRes.json();
    if (upstreamJson.status !== "OK" || !upstreamJson.result) {
      console.error("Google Places API status:", upstreamJson.status);
      return NextResponse.json(
        { error: "Unable to load reviews at this time" },
        { status: 502, headers: noStoreHeaders },
      );
    }

    const payload = {
      rating: upstreamJson.result.rating ?? null,
      totalReviews: upstreamJson.result.user_ratings_total ?? 0,
      reviews: Array.isArray(upstreamJson.result.reviews)
        ? upstreamJson.result.reviews
        : [],
    };

    cachedPayload = {
      data: payload,
      expiresAt: now + CACHE_TTL_MS,
    };

    return NextResponse.json(payload, { headers: noStoreHeaders });
  } catch (err) {
    console.error("Google Reviews fetch failed:", err);
    return NextResponse.json(
      { error: "Unable to load reviews at this time" },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
