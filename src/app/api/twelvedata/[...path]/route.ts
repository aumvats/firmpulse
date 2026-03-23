import { NextRequest, NextResponse } from "next/server";

const TD_BASE = "https://api.twelvedata.com";

const ALLOWED_PATHS = ["price", "time_series", "quote"];

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const apiKey = process.env.TWELVE_DATA_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Twelve Data API key not configured" }, { status: 500 });
  }

  const pathStr = path.join("/");

  if (!ALLOWED_PATHS.includes(pathStr)) {
    return NextResponse.json({ error: "Endpoint not allowed" }, { status: 403 });
  }
  const searchParams = request.nextUrl.searchParams;
  const url = new URL(`${TD_BASE}/${pathStr}`);

  searchParams.forEach((value, key) => {
    url.searchParams.set(key, value);
  });
  url.searchParams.set("apikey", apiKey);

  try {
    const res = await fetch(url.toString(), { next: { revalidate: 1800 } });
    if (!res.ok) {
      return NextResponse.json(
        { error: `Twelve Data API error: ${res.status} ${res.statusText}` },
        { status: res.status }
      );
    }

    const data = await res.json();

    // Twelve Data returns { status: "error", ... } on errors
    if (data.status === "error") {
      return NextResponse.json(
        { error: data.message || "Twelve Data error" },
        { status: 400 }
      );
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error("Twelve Data proxy error:", err);
    return NextResponse.json(
      { error: "Failed to fetch from Twelve Data" },
      { status: 502 }
    );
  }
}
