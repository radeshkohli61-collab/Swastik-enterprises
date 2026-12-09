import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const noStore = {
  "Cache-Control": "private, no-store, no-cache, must-revalidate",
};

export async function GET(req: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

    const allowed = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    if (!supabaseUrl || !anonKey || !serviceKey || allowed.length === 0) {
      console.error("Admin API environment configuration is incomplete");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500, headers: noStore },
      );
    }

    const token = req.headers
      .get("authorization")
      ?.replace(/^Bearer\s+/i, "")
      .trim();

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: noStore },
      );
    }

    // Verify authenticated user with Supabase
    const supabaseAuth = createClient(supabaseUrl, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data: userData, error: authError } =
      await supabaseAuth.auth.getUser(token);

    const email = userData.user?.email?.trim().toLowerCase();

    if (authError || !email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: noStore },
      );
    }

    // Server-side admin authorization
    if (!allowed.includes(email)) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403, headers: noStore },
      );
    }

    // Privileged database client: never expose this key to the browser
    const supabaseAdmin = createClient(supabaseUrl, serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const [leadsRes, quotesRes, statsRes] = await Promise.all([
      supabaseAdmin
        .from("partner_leads")
        .select("*")
        .order("created_at", { ascending: false }),

      supabaseAdmin
        .from("quotes")
        .select("*")
        .order("created_at", { ascending: false }),

      supabaseAdmin
        .from("site_stats")
        .select("total_visits")
        .eq("id", "main_site")
        .maybeSingle(),
    ]);

    if (leadsRes.error || quotesRes.error || statsRes.error) {
      console.error("Admin database query failed", {
        leads: leadsRes.error?.message,
        quotes: quotesRes.error?.message,
        stats: statsRes.error?.message,
      });

      return NextResponse.json(
        { error: "Unable to load admin data" },
        { status: 500, headers: noStore },
      );
    }

    return NextResponse.json(
      {
        leads: leadsRes.data || [],
        quotes: quotesRes.data || [],
        visitorCount: Number(statsRes.data?.total_visits) || 0,
      },
      { headers: noStore },
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "digest" in error &&
      (error as { digest?: string }).digest === "NEXT_PRERENDER_INTERRUPTED"
    ) {
      throw error;
    }

    console.error("Admin API error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: noStore },
    );
  }
}
