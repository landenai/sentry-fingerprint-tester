import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";
import type { ReactNode } from "react";
import { SentryClient } from "../lib/api/sentry-client";
import type { SentryConfig } from "../lib/api/sentry-client";

interface AuthContextType {
  client: SentryClient | null;
  config: SentryConfig | null;
  selectedProject: string | null;
  isAuthenticated: boolean;
  setConfig: (config: SentryConfig) => void;
  setSelectedProject: (projectId: string) => void;
  clearConfig: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = "sentry-fingerprint-tester-config";
const PROJECT_STORAGE_KEY = "sentry-fingerprint-tester-project";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [config, setConfigState] = useState<SentryConfig | null>(() => {
    // Load config from localStorage on mount
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return null;
      }
    }
    return null;
  });

  const [selectedProject, setSelectedProjectState] = useState<string | null>(() => {
    // Load selected project from localStorage
    return localStorage.getItem(PROJECT_STORAGE_KEY);
  });

  const [client, setClient] = useState<SentryClient | null>(() => {
    if (config) {
      return new SentryClient(config);
    }
    return null;
  });

  // Update client when config changes
  useEffect(() => {
    if (config) {
      setClient(new SentryClient(config));
      // Save to localStorage
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } else {
      setClient(null);
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [config]);

  const setConfig = (newConfig: SentryConfig) => {
    setConfigState(newConfig);
  };

  const setSelectedProject = (projectId: string) => {
    setSelectedProjectState(projectId);
    localStorage.setItem(PROJECT_STORAGE_KEY, projectId);
  };

  const clearConfig = () => {
    setConfigState(null);
    setSelectedProjectState(null);
    localStorage.removeItem(PROJECT_STORAGE_KEY);
  };

  const isAuthenticated = Boolean(
    config?.organizationSlug && config?.accessToken && selectedProject
  );

  return (
    <AuthContext.Provider
      value={{
        client,
        config,
        selectedProject,
        isAuthenticated,
        setConfig,
        setSelectedProject,
        clearConfig,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
