import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from "../ui";
import type { SentryEvent } from "../../lib/fingerprinting/evaluator";

interface GroupingResultsProps {
  groups: Map<string, SentryEvent[]>;
}

export function GroupingResults({ groups }: GroupingResultsProps) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  if (groups.size === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-gray-500">
          No groups to display. Test a rule first.
        </CardContent>
      </Card>
    );
  }

  const sortedGroups = Array.from(groups.entries()).sort(
    (a, b) => b[1].length - a[1].length
  );

  return (
    <div className="space-y-4">
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-900">
                {groups.size}
              </div>
              <div className="text-sm text-blue-700">Fingerprint Groups</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-900">
                {Array.from(groups.values()).reduce(
                  (sum, events) => sum + events.length,
                  0
                )}
              </div>
              <div className="text-sm text-blue-700">Total Events</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {sortedGroups.map(([key, events]) => {
        const fingerprint = JSON.parse(key);
        const isExpanded = expandedGroups.has(key);

        return (
          <Card key={key}>
            <CardHeader className="cursor-pointer" onClick={() => toggleGroup(key)}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-base">
                    Fingerprint: {fingerprint.join(" → ")}
                  </CardTitle>
                  <p className="text-sm text-gray-500 mt-1">
                    {events.length} event{events.length !== 1 ? "s" : ""}
                  </p>
                </div>
                <Badge variant="primary">{events.length}</Badge>
              </div>
            </CardHeader>

            {isExpanded && (
              <CardContent className="space-y-2 pt-0">
                {events.map((event) => (
                  <div
                    key={event.id}
                    className="border border-gray-200 rounded p-2 text-sm"
                  >
                    <div className="font-medium">
                      {event["error.type"] || event.transaction || "Event"}
                    </div>
                    {event["error.value"] && (
                      <div className="text-gray-600 truncate">
                        {event["error.value"]}
                      </div>
                    )}
                    <div className="text-xs text-gray-400 mt-1">
                      {new Date(event.timestamp).toLocaleString()}
                    </div>
                  </div>
                ))}
              </CardContent>
            )}

            {!isExpanded && events.length > 0 && (
              <CardContent className="pt-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleGroup(key)}
                >
                  Show all {events.length} events
                </Button>
              </CardContent>
            )}
          </Card>
        );
      })}
    </div>
  );
}
