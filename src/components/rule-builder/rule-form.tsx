import { useState } from "react";
import { Label, Input, Select, Button } from "../ui";
import { SELECTOR_OPTIONS, FINGERPRINT_VARIABLES } from "./selector-options";
import type { Rule } from "../../lib/fingerprinting/rule-builder";
import { validateRule } from "../../lib/fingerprinting/rule-builder";

interface RuleFormProps {
  onSubmit: (rule: Rule) => void;
  disabled?: boolean;
}

export function RuleForm({ onSubmit, disabled }: RuleFormProps) {
  const [selector, setSelector] = useState("error.type");
  const [matcherValue, setMatcherValue] = useState("");
  const [fingerprint, setFingerprint] = useState("{{ error.type }}, {{ transaction }}");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const rule: Rule = {
      selector,
      matcherValue,
      fingerprint,
    };

    const validation = validateRule(rule);
    if (!validation.valid) {
      setErrors({ form: validation.error || "Invalid rule" });
      return;
    }

    setErrors({});
    onSubmit(rule);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="selector">Field Selector</Label>
        <Select
          id="selector"
          value={selector}
          onChange={(e) => setSelector(e.target.value)}
          disabled={disabled}
        >
          {SELECTOR_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <p className="text-sm text-gray-500">
          {SELECTOR_OPTIONS.find((o) => o.value === selector)?.description}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="matcher">Matcher Value</Label>
        <Input
          id="matcher"
          type="text"
          placeholder="e.g., TypeError, *Connection*, ValueError"
          value={matcherValue}
          onChange={(e) => setMatcherValue(e.target.value)}
          disabled={disabled}
        />
        <p className="text-sm text-gray-500">
          Value or pattern to match. Wildcards (*) are supported.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="fingerprint">Fingerprint Value</Label>
        <Input
          id="fingerprint"
          type="text"
          placeholder="e.g., {{ error.type }}, {{ transaction }}"
          value={fingerprint}
          onChange={(e) => setFingerprint(e.target.value)}
          disabled={disabled}
        />
        <div className="text-sm text-gray-500">
          <p className="mb-2">
            How to group matching events. Use variables and literals separated by commas.
          </p>
          <p className="mb-2">Available variables:</p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            {FINGERPRINT_VARIABLES.slice(0, 6).map((v) => (
              <div key={v.variable} className="flex items-start">
                <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">
                  {v.variable}
                </code>
              </div>
            ))}
          </div>
        </div>
      </div>

      {errors.form && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">
          {errors.form}
        </div>
      )}

      <Button type="submit" disabled={disabled} className="w-full">
        Test Rule
      </Button>
    </form>
  );
}
