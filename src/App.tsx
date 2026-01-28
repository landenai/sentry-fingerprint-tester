import { useState } from "react";
import { AuthProvider, useAuth } from "./contexts/auth-context";
import { AuthPanel } from "./components/config/auth-panel";
import { RuleForm } from "./components/rule-builder/rule-form";
import { RuleDisplay } from "./components/rule-builder/rule-display";
import { EventList } from "./components/events/event-list";
import type { Rule } from "./lib/fingerprinting/rule-builder";
import { useRuleTester } from "./hooks/use-rule-tester";

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [currentRule, setCurrentRule] = useState<Rule | null>(null);
  const { events, fingerprints, loading, error, testRule } =
    useRuleTester();

  const handleTestRule = async (rule: Rule) => {
    setCurrentRule(rule);
    await testRule(rule);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">
            Sentry Fingerprinting Rules Tester
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Test server-side fingerprinting rules against real Sentry events
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Auth Panel */}
        <AuthPanel />

        {/* Rule Builder Section */}
        {isAuthenticated && (
          <div className="space-y-4">
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold mb-4">Build Your Rule</h2>
              <RuleForm onSubmit={handleTestRule} disabled={loading} />
            </div>

            {/* Rule Display */}
            {currentRule && (
              <div>
                <RuleDisplay rule={currentRule} />
              </div>
            )}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
            <p className="mt-2 text-blue-700">Fetching events and evaluating fingerprints...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h3 className="text-red-900 font-semibold mb-2">Error</h3>
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Results Section */}
        {!loading && !error && events.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Events ({events.length})</h2>
            <EventList events={events} fingerprints={fingerprints} />
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && isAuthenticated && events.length === 0 && currentRule && (
          <div className="bg-gray-100 border border-gray-300 rounded-lg p-12 text-center">
            <p className="text-gray-600">
              No results yet. Fill out the rule form and click "Test Rule" to get started.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto px-4 py-6 text-center text-sm text-gray-500">
        <p>
          Learn more about{" "}
          <a
            href="https://docs.sentry.io/product/data-management-settings/event-grouping/fingerprint-rules/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            Sentry Fingerprinting Rules
          </a>
        </p>
      </footer>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
