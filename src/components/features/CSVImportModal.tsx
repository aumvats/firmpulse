"use client";

import { useState, useRef } from "react";
import Papa from "papaparse";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

interface CSVImportModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (tickers: string[]) => void;
  currentCount: number;
  limit: number;
  validTickers?: Set<string>;
}

interface ParseResult {
  valid: string[];
  invalid: string[];
}

export function CSVImportModal({
  open,
  onClose,
  onImport,
  currentCount,
  limit,
  validTickers,
}: CSVImportModalProps) {
  const [result, setResult] = useState<ParseResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(file: File) {
    setError(null);
    setResult(null);
    setLoading(true);

    Papa.parse(file, {
      complete(results) {
        setLoading(false);
        const rows = results.data as string[][];
        if (!rows.length) {
          setError("Could not parse the CSV file. Ensure the file has one ticker per row in the first column.");
          return;
        }

        // Determine ticker column
        const header = rows[0];
        let tickerColIndex = 0;
        if (header) {
          const idx = header.findIndex(
            (h) => typeof h === "string" && h.toLowerCase().trim() === "ticker"
          );
          if (idx >= 0) tickerColIndex = idx;
        }

        // Extract tickers (skip header if it looks like one)
        const startRow = header && header[tickerColIndex]?.toLowerCase().trim() === "ticker" ? 1 : 0;
        const tickers = rows
          .slice(startRow)
          .map((row) => (row[tickerColIndex] || "").trim().toUpperCase())
          .filter((t) => t.length > 0 && t.length <= 10);

        const unique = [...new Set(tickers)];

        // Validate against known tickers if available
        const valid: string[] = [];
        const invalid: string[] = [];
        for (const t of unique) {
          if (validTickers && validTickers.size > 0) {
            if (validTickers.has(t)) valid.push(t);
            else invalid.push(t);
          } else {
            valid.push(t); // Accept all if no validation set
          }
        }

        setResult({ valid, invalid });
      },
      error() {
        setLoading(false);
        setError("Could not parse the CSV file. Ensure the file has one ticker per row in the first column.");
      },
    });
  }

  function handleConfirm() {
    if (!result) return;
    const available = limit - currentCount;
    const toImport = result.valid.slice(0, available);
    onImport(toImport);
    setResult(null);
    onClose();
  }

  const available = limit - currentCount;
  const wouldExceed = result && result.valid.length > available;

  return (
    <Modal open={open} onClose={onClose} title="Import Suppliers from CSV">
      <div className="space-y-4">
        {!result && !error && (
          <>
            <p className="text-sm text-text-secondary">
              Upload a CSV file with one ticker per row in the first column (or a column named &quot;ticker&quot;).
            </p>
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <input
                ref={fileRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
              <Button
                variant="secondary"
                onClick={() => fileRef.current?.click()}
                loading={loading}
              >
                Choose CSV File
              </Button>
              <p className="text-xs text-text-secondary mt-2">or drag and drop a .csv file</p>
            </div>
          </>
        )}

        {error && (
          <div className="p-4 bg-error/10 border border-error/20 rounded-md">
            <p className="text-sm text-error">{error}</p>
            <Button size="sm" variant="secondary" className="mt-2" onClick={() => {
              setError(null);
              fileRef.current?.click();
            }}>
              Try Again
            </Button>
          </div>
        )}

        {result && (
          <>
            <div className="p-4 bg-surface rounded-md text-sm space-y-1">
              <p className="text-text-primary font-medium">
                Found {result.valid.length + result.invalid.length} tickers.{" "}
                <span className="text-success">{result.valid.length} valid</span>
                {result.invalid.length > 0 && (
                  <>, <span className="text-error">{result.invalid.length} not found</span></>
                )}
              </p>
              {result.invalid.length > 0 && (
                <p className="text-text-secondary">
                  Not found: {result.invalid.join(", ")} — these may be private companies.
                </p>
              )}
              {wouldExceed && (
                <p className="text-warning mt-2">
                  Your plan supports {limit} companies. Only the first {available} tickers will be added.
                </p>
              )}
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="secondary" onClick={() => { setResult(null); }}>
                Cancel
              </Button>
              <Button onClick={handleConfirm}>
                Import {Math.min(result.valid.length, available)} Suppliers
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
