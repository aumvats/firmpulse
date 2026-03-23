import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("watchlist")
    .select("*")
    .eq("user_id", user.id)
    .order("added_at", { ascending: false });

  if (error) {
    console.error("Watchlist fetch error:", error);
    return NextResponse.json({ error: "Failed to load watchlist" }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { ticker } = body;

  if (!ticker || typeof ticker !== "string") {
    return NextResponse.json({ error: "Missing ticker" }, { status: 400 });
  }

  const { count, error: countError } = await supabase
    .from("watchlist")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  if (countError) {
    console.error("Watchlist count error:", countError);
    return NextResponse.json({ error: "Failed to check watchlist limit" }, { status: 500 });
  }

  // Get user tier
  const { data: prefs } = await supabase
    .from("user_preferences")
    .select("tier")
    .eq("user_id", user.id)
    .single();

  const tier = prefs?.tier || "free";
  const limit = tier === "pro" ? 20 : tier === "team" ? 50 : 3;

  if ((count ?? 0) >= limit) {
    return NextResponse.json(
      { error: `Watchlist limit reached (${limit} companies for ${tier} tier)` },
      { status: 403 }
    );
  }

  const { data, error } = await supabase
    .from("watchlist")
    .upsert(
      { user_id: user.id, ticker: ticker.toUpperCase() },
      { onConflict: "user_id,ticker" }
    )
    .select()
    .single();

  if (error) {
    console.error("Watchlist add error:", error);
    return NextResponse.json({ error: "Failed to add to watchlist" }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
