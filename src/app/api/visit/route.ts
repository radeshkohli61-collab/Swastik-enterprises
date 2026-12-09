import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const COOKIE_NAME = "swastik_v";

function isTrustedRequest(req: NextRequest): boolean {
  const userAgent = req.headers.get("user-agent")?.trim();
  if (!userAgent) return false;

  const expectedOrigin = req.nextUrl.origin;
  const originHeader = req.headers.get("origin");
  const refererHeader = req.headers.get("referer");

  if (originHeader) {
    try {
      return new URL(originHeader).origin === expectedOrigin;
    } catch {
      return false;
    }
  }

  if (refererHeader) {
    try {
      return new URL(refererHeader).origin === expectedOrigin;
    } catch {
      return false;
    }
  }

  // Allow same-origin navigation/fetch when Origin & Referer are omitted
  return true;
}

export async function POST(req: NextRequest) {
  if (req.cookies.get(COOKIE_NAME)?.value === "1") {
    return NextResponse.json({ counted: false });
  }

  if (!isTrustedRequest(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json(
      { error: "Server configuration error" },
      { status: 500 },
    );
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error } = await supabaseAdmin.rpc("increment_site_visits");
  if (error) {
    console.error("Visitor increment failed:", error.message);
    return NextResponse.json(
      { error: "Unable to record visit" },
      { status: 500 },
    );
  }

  const res = NextResponse.json({ counted: true });
  res.cookies.set(COOKIE_NAME, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24,
  });

  return res;
}
