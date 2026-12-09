import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const noStore = {
  "Cache-Control": "private, no-store, no-cache, must-revalidate",
};

export async function POST(req: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const allowed = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    if (!supabaseUrl || !anonKey || allowed.length === 0) {
      console.error("Admin verify env configuration is incomplete");
      return NextResponse.json(
        { isAdmin: false, error: "Server configuration error" },
        { status: 500, headers: noStore },
      );
    }

    const token = req.headers
      .get("authorization")
      ?.replace(/^Bearer\s+/i, "")
      .trim();

    if (!token) {
      return NextResponse.json(
        { isAdmin: false, error: "Unauthorized" },
        { status: 401, headers: noStore },
      );
    }

    const supabase = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await supabase.auth.getUser(token);
    const email = data.user?.email?.trim().toLowerCase();

    if (error || !email) {
      return NextResponse.json(
        { isAdmin: false, error: "Unauthorized" },
        { status: 401, headers: noStore },
      );
    }

    if (!allowed.includes(email)) {
      return NextResponse.json(
        { isAdmin: false, error: "Forbidden" },
        { status: 403, headers: noStore },
      );
    }

    return NextResponse.json({ isAdmin: true, email }, { headers: noStore });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "digest" in error &&
      (error as { digest?: string }).digest === "NEXT_PRERENDER_INTERRUPTED"
    ) {
      throw error;
    }

    console.error("Admin verify error:", error);
    return NextResponse.json(
      { isAdmin: false, error: "Server error" },
      { status: 500, headers: noStore },
    );
  }
}
