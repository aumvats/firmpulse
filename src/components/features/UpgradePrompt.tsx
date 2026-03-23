import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface UpgradePromptProps {
  message: string;
  feature: string;
}

export function UpgradePrompt({ message, feature }: UpgradePromptProps) {
  return (
    <Card className="bg-accent/5 border-accent/20 text-center">
      <div className="max-w-md mx-auto">
        <svg className="w-10 h-10 mx-auto text-accent mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        <h3 className="font-heading text-base font-semibold text-text-primary mb-1">
          Upgrade to Pro
        </h3>
        <p className="text-sm text-text-secondary mb-4">{message}</p>
        <Button size="sm">
          Upgrade — $19/month
        </Button>
        <p className="text-xs text-text-secondary mt-2">
          Unlock {feature}, unlimited PDF exports, CSV import, and more.
        </p>
      </div>
    </Card>
  );
}
