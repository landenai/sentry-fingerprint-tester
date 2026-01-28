import { useState } from "react";
import { Button, Card, CardContent } from "../ui";
import type { Rule } from "../../lib/fingerprinting/rule-builder";
import { formatRule } from "../../lib/fingerprinting/rule-builder";

interface RuleDisplayProps {
  rule: Rule | null;
}

export function RuleDisplay({ rule }: RuleDisplayProps) {
  const [copied, setCopied] = useState(false);

  if (!rule) {
    return null;
  }

  const formattedRule = formatRule(rule);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedRule);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <Card className="bg-gray-50">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-500 mb-1">
              Formatted Rule (copy-pasteable)
            </p>
            <code className="block text-sm font-mono bg-white border border-gray-200 rounded px-3 py-2 overflow-x-auto">
              {formattedRule}
            </code>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleCopy}
            className="flex-shrink-0"
          >
            {copied ? "Copied!" : "Copy"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
