import type { SanctionsResponse, ComplianceCheck, SanctionsResult } from "@/types/sanctions";

async function searchSanctions(
  query: string,
  schema: "Company" | "Person",
  serverSide = false
): Promise<SanctionsResult[]> {
  if (serverSide) {
    const apiKey = process.env.OPENSANCTIONS_API_KEY;
    if (!apiKey) {
      console.warn("OPENSANCTIONS_API_KEY not set — compliance check skipped");
      throw new Error("Sanctions API key not configured");
    }

    try {
      const url = `https://api.opensanctions.org/search/default?q=${encodeURIComponent(query)}&schema=${schema}`;
      const res = await fetch(url, {
        headers: { Authorization: `ApiKey ${apiKey}` },
        next: { revalidate: 604800 },
      });
      if (!res.ok) {
        throw new Error(`Sanctions API error: ${res.status}`);
      }
      const data: SanctionsResponse = await res.json();
      return data.results || [];
    } catch (err) {
      console.error("Sanctions server-side search error:", err);
      throw err;
    }
  }

  try {
    const res = await fetch(
      `/api/sanctions?q=${encodeURIComponent(query)}&schema=${schema}`
    );
    if (!res.ok) {
      throw new Error(`Sanctions proxy error: ${res.status}`);
    }
    const data = await res.json();
    if (data.status === "unavailable") {
      throw new Error(data.message || "Sanctions check unavailable");
    }
    return data.results || [];
  } catch (err) {
    console.error("Sanctions client-side search error:", err);
    throw err;
  }
}

export async function checkCompliance(
  companyName: string,
  ceoName: string | null,
  serverSide = false
): Promise<ComplianceCheck> {
  try {
    const [companyMatches, ceoMatches] = await Promise.all([
      searchSanctions(companyName, "Company", serverSide),
      ceoName ? searchSanctions(ceoName, "Person", serverSide) : Promise.resolve([]),
    ]);

    const highScoreCompany = companyMatches.filter((m) => m.score > 0.7);
    const highScoreCeo = ceoMatches.filter((m) => m.score > 0.7);

    if (highScoreCompany.length > 0 || highScoreCeo.length > 0) {
      return {
        status: "flagged",
        companyMatches: highScoreCompany,
        ceoMatches: highScoreCeo,
        message: "Potential sanctions match — review required",
      };
    }

    return {
      status: "clear",
      companyMatches: [],
      ceoMatches: [],
      message: "No sanctions matches",
    };
  } catch (err) {
    console.error("Compliance check failed:", err);
    return {
      status: "unavailable",
      companyMatches: [],
      ceoMatches: [],
      message: "Compliance screening unavailable",
    };
  }
}
