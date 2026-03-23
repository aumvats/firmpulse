import { NextRequest, NextResponse } from "next/server";

const SANCTIONS_BASE = "https://api.opensanctions.org";

export async function GET(request: NextRequest) {
  const apiKey = process.env.OPENSANCTIONS_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ status: "unavailable", message: "Sanctions API key not configured" });
  }

  const q = request.nextUrl.searchParams.get("q");
  const schema = request.nextUrl.searchParams.get("schema") || "Company";

  if (!q) {
    return NextResponse.json({ error: "Missing query parameter 'q'" }, { status: 400 });
  }

  try {
    const url = `${SANCTIONS_BASE}/search/default?q=${encodeURIComponent(q)}&schema=${schema}`;
    const res = await fetch(url, {
      headers: { Authorization: `ApiKey ${apiKey}` },
      next: { revalidate: 604800 }, // 7 days
    });

    if (res.status === 429) {
      return NextResponse.json({ status: "unavailable", message: "Rate limited" });
    }

    if (!res.ok) {
      return NextResponse.json(
        { status: "unavailable", message: `Sanctions API error: ${res.status}` }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    console.error("Sanctions proxy error:", err);
    return NextResponse.json({ status: "unavailable", message: "Sanctions check failed" });
  }
}
