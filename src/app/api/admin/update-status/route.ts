import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const ALLOWED_LEAD_STATUSES = [
  "Pending",
  "Verified & Paid",
  "Rejected",
] as const;
const ALLOWED_QUOTE_STATUSES = [
  "New",
  "Contacted",
  "Booked",
  "Closed",
] as const;

const noStore = {
  "Cache-Control": "private, no-store, no-cache, must-revalidate",
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(req: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

    const allowedEmails = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    if (!supabaseUrl || !anonKey || !serviceKey || allowedEmails.length === 0) {
      console.error("Admin update-status env configuration incomplete");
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

    const supabaseAuth = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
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

    if (!allowedEmails.includes(email)) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403, headers: noStore },
      );
    }

    let body: { table?: unknown; id?: unknown; status?: unknown };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload" },
        { status: 400, headers: noStore },
      );
    }

    const { table, id, status } = body;

    if (
      typeof id !== "string" ||
      !UUID_REGEX.test(id.trim()) ||
      typeof status !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid payload" },
        { status: 400, headers: noStore },
      );
    }

    const cleanId = id.trim();
    const isValidLead =
      table === "partner_leads" &&
      (ALLOWED_LEAD_STATUSES as readonly string[]).includes(status);
    const isValidQuote =
      table === "quotes" &&
      (ALLOWED_QUOTE_STATUSES as readonly string[]).includes(status);

    if (!isValidLead && !isValidQuote) {
      return NextResponse.json(
        { error: "Invalid table or status" },
        { status: 400, headers: noStore },
      );
    }

    const targetTable = isValidLead ? "partner_leads" : "quotes";

    const supabaseAdmin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: updatedRow, error } = await supabaseAdmin
      .from(targetTable)
      .update({ status })
      .eq("id", cleanId)
      .select("id, status")
      .maybeSingle();

    if (error) {
      console.error("Failed to update status:", error.message);
      return NextResponse.json(
        { error: "Unable to update status" },
        { status: 500, headers: noStore },
      );
    }

    if (!updatedRow) {
      return NextResponse.json(
        { error: "Record not found" },
        { status: 404, headers: noStore },
      );
    }

    return NextResponse.json(
      { success: true, id: updatedRow.id, status: updatedRow.status },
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

    console.error("Admin update-status error:", error);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500, headers: noStore },
    );
  }
}
