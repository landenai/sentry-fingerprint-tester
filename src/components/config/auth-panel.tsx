import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent, Label, Input, Button, Select } from "../ui";
import { useAuth } from "../../contexts/auth-context";
import { SentryClient } from "../../lib/api/sentry-client";

interface Project {
  id: string;
  slug: string;
  name: string;
}

export function AuthPanel() {
  const { config, selectedProject, setConfig, setSelectedProject, isAuthenticated, clearConfig } = useAuth();

  const [organizationSlug, setOrganizationSlug] = useState(
    config?.organizationSlug || ""
  );
  const [accessToken, setAccessToken] = useState(config?.accessToken || "");
  const [region, setRegion] = useState<"us" | "de">(config?.region || "us");
  const [showToken, setShowToken] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [projectsError, setProjectsError] = useState<string | null>(null);

  // Fetch projects when config is saved
  useEffect(() => {
    if (config?.organizationSlug && config?.accessToken) {
      fetchProjects();
    }
  }, [config?.organizationSlug, config?.accessToken]);

  const fetchProjects = async () => {
    if (!config) return;

    setLoadingProjects(true);
    setProjectsError(null);

    try {
      const client = new SentryClient(config);
      const fetchedProjects = await client.getProjects();
      setProjects(fetchedProjects);
    } catch (error) {
      setProjectsError(
        error instanceof Error ? error.message : "Failed to fetch projects"
      );
      setProjects([]);
    } finally {
      setLoadingProjects(false);
    }
  };

  const handleSave = () => {
    if (organizationSlug && accessToken) {
      setConfig({
        organizationSlug,
        accessToken,
        region,
      });
    }
  };

  const handleProjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const projectId = e.target.value;
    if (projectId) {
      setSelectedProject(projectId);
    }
  };

  const handleClear = () => {
    clearConfig();
    setOrganizationSlug("");
    setAccessToken("");
    setRegion("us");
    setProjects([]);
    setProjectsError(null);
  };

  const hasCredentials = Boolean(config?.organizationSlug && config?.accessToken);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuration</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="region">Sentry Region</Label>
          <Select
            id="region"
            value={region}
            onChange={(e) => setRegion(e.target.value as "us" | "de")}
          >
            <option value="us">🇺🇸 US (us.sentry.io)</option>
            <option value="de">🇪🇺 EU (sentry.io)</option>
          </Select>
          <p className="text-xs text-gray-500">
            Select your Sentry instance region
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="org">Organization Slug</Label>
          <Input
            id="org"
            type="text"
            placeholder="e.g., my-organization"
            value={organizationSlug}
            onChange={(e) => setOrganizationSlug(e.target.value)}
          />
          <p className="text-xs text-gray-500">
            Found in your Sentry URL: sentry.io/organizations/[slug]/
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="token">Access Token</Label>
          <div className="flex gap-2">
            <Input
              id="token"
              type={showToken ? "text" : "password"}
              placeholder="Enter your Sentry access token"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              className="flex-1"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowToken(!showToken)}
            >
              {showToken ? "Hide" : "Show"}
            </Button>
          </div>
          <p className="text-xs text-gray-500">
            Create a token at: Settings → Auth Tokens (needs event:read scope)
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            type="button"
            onClick={handleSave}
            disabled={!organizationSlug || !accessToken}
            className="flex-1"
          >
            {hasCredentials ? "Update" : "Save"} Configuration
          </Button>
          {hasCredentials && (
            <Button
              type="button"
              variant="outline"
              onClick={handleClear}
            >
              Clear
            </Button>
          )}
        </div>

        {/* Project Selection */}
        {hasCredentials && (
          <div className="space-y-2 pt-2 border-t border-gray-200">
            <Label htmlFor="project">
              Project <span className="text-red-500">*</span>
            </Label>
            {loadingProjects ? (
              <div className="text-sm text-gray-500">Loading projects...</div>
            ) : projectsError ? (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">
                {projectsError}
              </div>
            ) : projects.length > 0 ? (
              <>
                <Select
                  id="project"
                  value={selectedProject || ""}
                  onChange={handleProjectChange}
                >
                  <option value="">Select a project...</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name} ({project.slug})
                    </option>
                  ))}
                </Select>
                <p className="text-xs text-gray-500">
                  Fingerprinting rules are applied per-project
                </p>
              </>
            ) : (
              <div className="text-sm text-gray-500">
                No projects found in this organization
              </div>
            )}
          </div>
        )}

        {isAuthenticated && (
          <div className="text-sm text-green-600 bg-green-50 border border-green-200 rounded-md p-3">
            <div>
              <strong>Connected!</strong>
            </div>
            <div className="text-xs mt-1">
              Organization: {config?.organizationSlug}
              <br />
              Project: {projects.find((p) => p.id === selectedProject)?.name || selectedProject}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
