import { useState } from "react";
import { useAuth } from "../contexts/auth-context";
import type { Rule } from "../lib/fingerprinting/rule-builder";
import { buildQuery } from "../lib/fingerprinting/rule-builder";
import type { SentryEvent } from "../lib/fingerprinting/evaluator";
import {
  evaluateFingerprint,
  groupEventsByFingerprint,
} from "../lib/fingerprinting/evaluator";
import { SentryApiError } from "../lib/api/sentry-client";

interface UseRuleTesterResult {
  events: SentryEvent[];
  groups: Map<string, SentryEvent[]>;
  fingerprints: Map<SentryEvent, string[]>;
  loading: boolean;
  error: string | null;
  testRule: (rule: Rule) => Promise<void>;
}

export function useRuleTester(): UseRuleTesterResult {
  const { client, selectedProject } = useAuth();
  const [events, setEvents] = useState<SentryEvent[]>([]);
  const [groups, setGroups] = useState<Map<string, SentryEvent[]>>(new Map());
  const [fingerprints, setFingerprints] = useState<Map<SentryEvent, string[]>>(
    new Map()
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const testRule = async (rule: Rule) => {
    if (!client) {
      setError("Not authenticated. Please configure your Sentry credentials.");
      return;
    }

    if (!selectedProject) {
      setError("Please select a project before testing rules.");
      return;
    }

    setLoading(true);
    setError(null);
    setEvents([]);
    setGroups(new Map());
    setFingerprints(new Map());

    try {
      // Step 1: Build query from rule
      const query = buildQuery(rule.selector, rule.matcherValue);

      // Step 2: Fetch events from Sentry API
      const response = await client.searchEvents({
        query,
        dataset: "errors", // Default to errors dataset
        project: selectedProject, // Use selected project
        statsPeriod: "30d",
        perPage: 50,
      });

      if (!response.data || response.data.length === 0) {
        setError("No events found matching the rule criteria.");
        return;
      }

      setEvents(response.data);

      // Step 3: Evaluate fingerprints for each event
      const fpMap = new Map<SentryEvent, string[]>();
      for (const event of response.data) {
        const fp = evaluateFingerprint(event, rule.fingerprint);
        fpMap.set(event, fp);
      }
      setFingerprints(fpMap);

      // Step 4: Group events by computed fingerprint
      const grouped = groupEventsByFingerprint(
        response.data,
        rule.fingerprint
      );
      setGroups(grouped);
    } catch (err) {
      if (err instanceof SentryApiError) {
        setError(`Sentry API Error: ${err.message}`);
      } else if (err instanceof Error) {
        setError(`Error: ${err.message}`);
      } else {
        setError("An unknown error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    events,
    groups,
    fingerprints,
    loading,
    error,
    testRule,
  };
}
