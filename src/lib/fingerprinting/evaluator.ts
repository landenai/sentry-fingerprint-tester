/**
 * Sentry event structure based on Events API response
 */
export interface SentryEvent {
  id: string;
  timestamp: string;
  "error.type"?: string;
  "error.value"?: string;
  transaction?: string;
  level?: string;
  logger?: string;
  message?: string;
  platform?: string;
  tags?: Array<{ key: string; value: string }>;
  fingerprint?: string[];
  [key: string]: unknown;
}

/**
 * Extract a value from an event using a path
 * @param event - The Sentry event
 * @param path - Path to the value (e.g., "error.type", "tags[environment]")
 * @returns The extracted value or undefined
 */
function extractValue(event: SentryEvent, path: string): string | undefined {
  // Handle direct properties
  if (path in event) {
    const value = event[path];
    return typeof value === "string" ? value : String(value);
  }

  // Handle tags[key] format
  const tagMatch = path.match(/^tags\[([^\]]+)\]$/);
  if (tagMatch && event.tags) {
    const tagKey = tagMatch[1];
    const tag = event.tags.find((t) => t.key === tagKey);
    return tag?.value;
  }

  return undefined;
}

/**
 * Parse a fingerprint template and extract variable names
 * @param template - Template string (e.g., "{{ error.type }}, {{ transaction }}")
 * @returns Array of variable names
 */
function parseTemplate(template: string): string[] {
  const regex = /\{\{\s*([^}]+)\s*\}\}/g;
  const variables: string[] = [];
  let match;

  while ((match = regex.exec(template)) !== null) {
    variables.push(match[1].trim());
  }

  return variables;
}

/**
 * Evaluate a fingerprint template against an event
 * @param event - The Sentry event
 * @param template - Fingerprint template string
 * @returns Array of fingerprint parts
 */
export function evaluateFingerprint(
  event: SentryEvent,
  template: string
): string[] {
  // Split by comma to get individual parts
  const parts = template.split(",").map((part) => part.trim());

  return parts.map((part) => {
    // Check if this part contains variables
    const variables = parseTemplate(part);

    if (variables.length === 0) {
      // No variables, return as-is (literal string)
      return part;
    }

    // Replace all variables in this part
    let result = part;
    for (const variable of variables) {
      if (variable === "default") {
        // {{ default }} means use Sentry's default fingerprint
        return event.fingerprint?.join(", ") || "default";
      }

      const value = extractValue(event, variable);
      const replacement = value || `<missing:${variable}>`;
      result = result.replace(`{{ ${variable} }}`, replacement);
      result = result.replace(`{{${variable}}}`, replacement);
    }

    return result;
  });
}

/**
 * Group events by their computed fingerprints
 * @param events - Array of Sentry events
 * @param template - Fingerprint template to evaluate
 * @returns Map of fingerprint (as string) to array of events
 */
export function groupEventsByFingerprint(
  events: SentryEvent[],
  template: string
): Map<string, SentryEvent[]> {
  const groups = new Map<string, SentryEvent[]>();

  for (const event of events) {
    const fingerprint = evaluateFingerprint(event, template);
    const key = JSON.stringify(fingerprint); // Use JSON string as map key

    const existing = groups.get(key);
    if (existing) {
      existing.push(event);
    } else {
      groups.set(key, [event]);
    }
  }

  return groups;
}

/**
 * Compute statistics for fingerprint grouping results
 * @param groups - Map of fingerprints to events
 * @returns Statistics object
 */
export function computeGroupingStats(groups: Map<string, SentryEvent[]>) {
  const totalEvents = Array.from(groups.values()).reduce(
    (sum, events) => sum + events.length,
    0
  );
  const totalGroups = groups.size;
  const largestGroup = Math.max(
    ...Array.from(groups.values()).map((events) => events.length)
  );
  const smallestGroup = Math.min(
    ...Array.from(groups.values()).map((events) => events.length)
  );
  const avgGroupSize = totalEvents / totalGroups;

  return {
    totalEvents,
    totalGroups,
    largestGroup,
    smallestGroup,
    avgGroupSize,
  };
}
