import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (!code) {
    return NextResponse.json({ error: "Missing country code" }, { status: 400 });
  }

  try {
    const res = await fetch(
      `https://restcountries.com/v3.1/alpha/${encodeURIComponent(code)}?fields=flags,currencies,name`,
      { next: { revalidate: 2592000 } } // 30 days
    );

    if (!res.ok) {
      return NextResponse.json({ error: "Country not found" }, { status: 404 });
    }

    const data = await res.json();
    const country = Array.isArray(data) ? data[0] : data;
    return NextResponse.json({
      flag: country?.flags?.svg || null,
      name: country?.name?.common || code,
      currencies: country?.currencies || null,
    });
  } catch (err) {
    console.error("Countries proxy error:", err);
    return NextResponse.json({ error: "Failed to fetch country data" }, { status: 502 });
  }
}
