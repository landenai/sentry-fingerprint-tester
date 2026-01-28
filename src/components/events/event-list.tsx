import { Card, CardHeader, CardTitle, CardContent, Badge } from "../ui";
import { useAuth } from "../../contexts/auth-context";
import type { SentryEvent } from "../../lib/fingerprinting/evaluator";

interface EventListProps {
  events: SentryEvent[];
  fingerprints: Map<SentryEvent, string[]>;
}

export function EventList({ events, fingerprints }: EventListProps) {
  const { config } = useAuth();
  if (events.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-gray-500">
          No events found. Try adjusting your rule or time range.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Fetched Events ({events.length})</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {events.map((event) => {
          const fp = fingerprints.get(event) || [];
          const issueId = event.issue as string | undefined;
          const projectSlug = event.project as string | undefined;

          // Build Sentry issue URL
          const sentryBaseUrl = config?.region === "us" ? "https://us.sentry.io" : "https://sentry.io";
          const issueUrl = issueId && config?.organizationSlug && projectSlug
            ? `${sentryBaseUrl}/organizations/${config.organizationSlug}/issues/${issueId}/?project=${projectSlug}`
            : null;

          return (
            <div
              key={event.id}
              className="border border-gray-200 rounded-md p-3 hover:bg-gray-50"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">
                      {event["error.type"] || event.transaction || "Event"}
                    </span>
                    {event.level && (
                      <Badge variant="outline" className="text-xs">
                        {event.level}
                      </Badge>
                    )}
                  </div>
                  {event["error.value"] && (
                    <p className="text-sm text-gray-600 truncate">
                      {event["error.value"]}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-xs text-gray-400">
                      {new Date(event.timestamp).toLocaleString()}
                    </p>
                    {issueId && (
                      <>
                        <span className="text-xs text-gray-300">•</span>
                        {issueUrl ? (
                          <a
                            href={issueUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:underline"
                          >
                            Issue {issueId}
                          </a>
                        ) : (
                          <span className="text-xs text-gray-400">Issue {issueId}</span>
                        )}
                      </>
                    )}
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <Badge variant="primary">
                    {fp.join(", ") || "No fingerprint"}
                  </Badge>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
