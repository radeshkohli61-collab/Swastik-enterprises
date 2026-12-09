import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  if (req.cookies.get("swastik_v")?.value === "1") {
    return NextResponse.json({ counted: false });
  }

  const ua = req.headers.get("user-agent") || "";
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!ua || (origin && host && !origin.includes(host))) {
    return NextResponse.json({ counted: false }, { status: 403 });
  }

  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const { error } = await supabaseAdmin.rpc("increment_site_visits");
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const res = NextResponse.json({ counted: true });
  res.cookies.set("swastik_v", "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
  return res;
}
