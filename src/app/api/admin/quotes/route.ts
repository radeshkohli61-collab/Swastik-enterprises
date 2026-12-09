import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  try {
    const { full_name, phone, event_type, event_date, location, details } =
      await req.json();

    if (!full_name?.trim() || !phone?.trim() || !event_type?.trim()) {
      return NextResponse.json(
        { error: "Name, phone, and event type are required." },
        { status: 400 },
      );
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY!,
    );

    const { error } = await supabaseAdmin.from("quotes").insert([
      {
        full_name: String(full_name).trim().slice(0, 120),
        phone: String(phone).trim().slice(0, 30),
        event_type: String(event_type).trim().slice(0, 80),
        event_date: event_date ? String(event_date).trim() : null,
        location: location ? String(location).trim().slice(0, 150) : "",
        details: details ? String(details).trim().slice(0, 1000) : "",
        status: "New",
      },
    ]);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
