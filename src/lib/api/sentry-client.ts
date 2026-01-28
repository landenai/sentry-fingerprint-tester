import type { SentryEvent } from "../fingerprinting/evaluator";

/**
 * Configuration for Sentry API client
 */
export interface SentryConfig {
  organizationSlug: string;
  accessToken: string;
  baseUrl?: string;
  region?: "us" | "de";
}

/**
 * Options for searching events
 */
export interface SearchEventsOptions {
  query: string;
  dataset?: "errors" | "spans" | "logs";
  project?: string;
  statsPeriod?: string;
  perPage?: number;
  sort?: string;
  fields?: string[];
}

/**
 * Response from events API
 */
export interface EventsResponse {
  data: SentryEvent[];
  meta?: {
    fields?: Record<string, string>;
  };
}

/**
 * API error response
 */
export interface ApiError {
  detail?: string;
  message?: string;
}

/**
 * Custom error for Sentry API failures
 */
export class SentryApiError extends Error {
  status?: number;
  response?: unknown;

  constructor(
    message: string,
    status?: number,
    response?: unknown
  ) {
    super(message);
    this.name = "SentryApiError";
    this.status = status;
    this.response = response;
  }
}

/**
 * Sentry API client for fetching events
 */
export class SentryClient {
  private config: Required<SentryConfig>;

  constructor(config: SentryConfig) {
    // Determine base URL based on region
    let defaultBaseUrl: string;
    if (import.meta.env.DEV) {
      // In development, use relative URL to go through Vite proxy
      defaultBaseUrl = "";
    } else {
      // In production, use full Sentry URL based on region
      const region = config.region || "us";
      defaultBaseUrl = region === "us" ? "https://us.sentry.io" : "https://sentry.io";
    }

    this.config = {
      ...config,
      baseUrl: config.baseUrl || defaultBaseUrl,
      region: config.region || "us",
    };
  }

  /**
   * Make an authenticated request to the Sentry API
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.config.baseUrl}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${this.config.accessToken}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      let errorMessage = `Sentry API error: ${response.status} ${response.statusText}`;
      let errorDetail = "";

      try {
        const errorData: ApiError = await response.json();
        errorDetail = JSON.stringify(errorData);
        errorMessage = errorData.detail || errorData.message || errorMessage;
      } catch {
        // If we can't parse the error response, use the default message
      }

      console.error(`API Error for ${url}:`, {
        status: response.status,
        statusText: response.statusText,
        detail: errorDetail,
      });

      throw new SentryApiError(errorMessage, response.status, errorDetail);
    }

    return response.json();
  }

  /**
   * Search for events using the Sentry Events API
   * @see https://docs.sentry.io/api/events/list-a-projects-events/
   */
  async searchEvents(options: SearchEventsOptions): Promise<EventsResponse> {
    const {
      query,
      dataset = "errors",
      project,
      statsPeriod = "30d",
      perPage = 50,
      sort = "-timestamp",
      fields = [],
    } = options;

    // Build query parameters
    const params = new URLSearchParams();
    params.append("dataset", dataset);
    params.append("query", query);
    params.append("statsPeriod", statsPeriod);
    params.append("per_page", String(perPage));
    params.append("sort", sort);

    if (project) {
      params.append("project", project);
    }

    // Add default fields based on dataset if none provided
    const defaultFields = this.getDefaultFields(dataset);
    const fieldsToFetch = fields.length > 0 ? fields : defaultFields;

    for (const field of fieldsToFetch) {
      params.append("field", field);
    }

    // Manually encode characters to match Sentry's exact format
    // URLSearchParams uses + for spaces, but Sentry uses %20
    // URLSearchParams doesn't encode * and ", but Sentry does
    const queryString = params.toString()
      .replace(/\*/g, '%2A')    // * → %2A
      .replace(/"/g, '%22')     // " → %22
      .replace(/\+/g, '%20');   // + → %20 (spaces)
    const endpoint = `/api/0/organizations/${this.config.organizationSlug}/events/?${queryString}`;

    console.log('Searching events:', {
      endpoint,
      queryRaw: query,
      queryInUrl: queryString.match(/query=([^&]+)/)?.[1],
      project,
      dataset,
      fullUrl: `${this.config.baseUrl}${endpoint}`
    });

    return this.request<EventsResponse>(endpoint);
  }

  /**
   * Get default fields for a dataset
   */
  private getDefaultFields(dataset: "errors" | "spans" | "logs"): string[] {
    switch (dataset) {
      case "errors":
        return [
          "id",
          "issue",
          "title",
          "project",
          "timestamp",
          "level",
          "message",
          "error.type",
          "error.value",
          "culprit",
          "transaction",
        ];
      case "spans":
        return [
          "id",
          "span.op",
          "span.description",
          "span.duration",
          "transaction",
          "timestamp",
          "project",
          "trace",
        ];
      case "logs":
        return [
          "id",
          "timestamp",
          "project",
          "message",
          "severity",
          "trace",
        ];
    }
  }

  /**
   * Get available projects for the organization
   */
  async getProjects(): Promise<Array<{ id: string; slug: string; name: string }>> {
    const endpoint = `/api/0/organizations/${this.config.organizationSlug}/projects/`;
    return this.request(endpoint);
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<SentryConfig>) {
    this.config = {
      ...this.config,
      ...config,
    };
  }

  /**
   * Test the connection and authentication
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.getProjects();
      return true;
    } catch {
      return false;
    }
  }
}
