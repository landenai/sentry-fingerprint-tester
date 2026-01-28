/**
 * Represents a fingerprinting rule
 */
export interface Rule {
  selector: string;      // Field selector (e.g., "error.type")
  matcherValue: string;  // Value or pattern to match (e.g., "TypeError")
  fingerprint: string;   // Fingerprint template (e.g., "{{ error.type }}, {{ transaction }}")
}

/**
 * Build a Sentry query string from rule components
 * @param selector - Field selector (e.g., "error.type")
 * @param matcherValue - Value to match (e.g., "TypeError")
 * @returns Sentry query string (e.g., "error.type:TypeError")
 */
export function buildQuery(selector: string, matcherValue: string): string {
  const hasWildcards = matcherValue.includes('*');

  // For string fields like error.value, auto-add wildcards for substring matching
  // This matches Sentry UI behavior
  const stringFields = ['error.value', 'message', 'transaction'];
  const isStringField = stringFields.includes(selector);

  if (hasWildcards) {
    // User entered wildcards - preserve them
    // Quote if there are spaces: error.value:"*Network request failed*"
    if (matcherValue.includes(' ')) {
      return `${selector}:"${matcherValue}"`;
    }
    return `${selector}:${matcherValue}`;
  }

  // No wildcards entered by user
  if (isStringField) {
    // Auto-add trailing wildcard for substring matching on string fields (matches Sentry UI)
    // Quote if there are spaces: error.value:"Network request failed*"
    if (matcherValue.includes(' ')) {
      return `${selector}:"${matcherValue}*"`;
    }
    return `${selector}:${matcherValue}*`;
  }

  // Exact match for other fields
  // Quote if there are spaces
  if (matcherValue.includes(' ')) {
    return `${selector}:"${matcherValue}"`;
  }

  return `${selector}:${matcherValue}`;
}

/**
 * Format a rule for display and copying
 * @param rule - The rule to format
 * @returns Formatted rule string (e.g., "error.type:TypeError -> {{ error.type }}, {{ transaction }}")
 */
export function formatRule(rule: Rule): string {
  return `${rule.selector}:${rule.matcherValue} -> ${rule.fingerprint}`;
}

/**
 * Parse a formatted rule string back into a Rule object
 * Useful for loading saved rules
 * @param ruleString - Formatted rule string
 * @returns Parsed Rule object or null if invalid
 */
export function parseRule(ruleString: string): Rule | null {
  const match = ruleString.match(/^(.+?):(.+?)\s*->\s*(.+)$/);
  if (!match) {
    return null;
  }

  const [, selector, matcherValue, fingerprint] = match;
  return {
    selector: selector.trim(),
    matcherValue: matcherValue.trim(),
    fingerprint: fingerprint.trim(),
  };
}

/**
 * Validate a rule
 * @param rule - Rule to validate
 * @returns Validation result with error message if invalid
 */
export function validateRule(rule: Rule): { valid: boolean; error?: string } {
  if (!rule.selector || rule.selector.trim() === "") {
    return { valid: false, error: "Selector is required" };
  }

  if (!rule.matcherValue || rule.matcherValue.trim() === "") {
    return { valid: false, error: "Matcher value is required" };
  }

  if (!rule.fingerprint || rule.fingerprint.trim() === "") {
    return { valid: false, error: "Fingerprint template is required" };
  }

  return { valid: true };
}
