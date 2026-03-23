export interface SanctionsResult {
  id: string;
  caption: string;
  schema: string;
  properties: Record<string, string[]>;
  datasets: string[];
  referents: string[];
  score: number;
}

export interface SanctionsResponse {
  results: SanctionsResult[];
  total: {
    value: number;
    relation: string;
  };
}

export type ComplianceStatus = "clear" | "flagged" | "unavailable";

export interface ComplianceCheck {
  status: ComplianceStatus;
  companyMatches: SanctionsResult[];
  ceoMatches: SanctionsResult[];
  message: string;
}
