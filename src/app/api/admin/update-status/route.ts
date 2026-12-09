import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const ALLOWED_LEAD_STATUSES = ["Pending", "Verified & Paid", "Rejected"];
const ALLOWED_QUOTE_STATUSES = ["New", "Contacted", "Booked", "Closed"];

export async function POST(req: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const serviceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

    if (!serviceKey) {
      return NextResponse.json(
        { error: "Missing service key" },
        { status: 500 },
      );
    }

    const token = req.headers
      .get("authorization")
      ?.replace(/^Bearer\s+/i, "")
      .trim();
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabaseAuth = createClient(supabaseUrl, anonKey);
    const { data: userData, error: authError } =
      await supabaseAuth.auth.getUser(token);
    const email = userData.user?.email?.toLowerCase();
    const allowed = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    if (authError || !email || !allowed.includes(email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { table, id, status } = await req.json();
    if (!id || typeof status !== "string") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    if (
      (table === "partner_leads" && !ALLOWED_LEAD_STATUSES.includes(status)) ||
      (table === "quotes" && !ALLOWED_QUOTE_STATUSES.includes(status)) ||
      (table !== "partner_leads" && table !== "quotes")
    ) {
      return NextResponse.json(
        { error: "Invalid table or status" },
        { status: 400 },
      );
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceKey);
    const { error } = await supabaseAdmin
      .from(table)
      .update({ status })
      .eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
