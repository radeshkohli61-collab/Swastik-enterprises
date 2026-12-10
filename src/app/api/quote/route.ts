import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 10;
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

const noStore = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || entry.resetAt <= now) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) return true;
  entry.count += 1;
  return false;
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many quote requests. Please try again shortly." },
        { status: 429, headers: noStore },
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !serviceKey) {
      console.error("Quote API missing Supabase configuration");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500, headers: noStore },
      );
    }

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request payload" },
        { status: 400, headers: noStore },
      );
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const phone =
      typeof body.phone === "string" ? body.phone.replace(/\D/g, "") : "";
    const eventType =
      typeof body.eventType === "string" ? body.eventType.trim() : "";
    const eventDate =
      typeof body.eventDate === "string" ? body.eventDate.trim() : "";
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";
    const venue =
      typeof body.venue === "string" && body.venue.trim()
        ? body.venue.trim()
        : notes;

    if (!name || !/^[0-9]{10}$/.test(phone) || !venue) {
      return NextResponse.json(
        {
          error:
            "Name, a valid 10-digit mobile number, and Venue / Location & Requirements are required.",
        },
        { status: 400, headers: noStore },
      );
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { error } = await supabaseAdmin.from("quotes").insert([
      {
        full_name: name,
        phone,
        event_type: eventType || "General Enquiry",
        event_date: eventDate || null,
        location: venue,
        guest_count: null,
        details: notes || null,
        status: "New",
      },
    ]);

    if (error) {
      console.error("Quote insert failed:", error.message);
      return NextResponse.json(
        { error: "Unable to save quote" },
        { status: 500, headers: noStore },
      );
    }

    return NextResponse.json({ success: true }, { headers: noStore });
  } catch (err) {
    console.error("Quote API error:", err);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500, headers: noStore },
    );
  }
}
