import { Button } from "@/components/ui/Button";

export default function ReportNotFound() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center">
      <div className="text-center px-4 animate-slide-up">
        <div className="w-20 h-20 mx-auto rounded-full bg-surface border border-border flex items-center justify-center mb-6">
          <svg className="w-10 h-10 text-text-secondary/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <h1 className="font-heading text-2xl font-bold text-text-primary mb-2 tracking-tight">
          Company Not Found
        </h1>
        <p className="text-text-secondary mb-6 max-w-md mx-auto leading-relaxed">
          Check the ticker symbol or try searching by company name. FirmPulse covers all US-listed public companies.
        </p>
        <a href="/">
          <Button>Search Another Company</Button>
        </a>
      </div>
    </div>
  );
}
