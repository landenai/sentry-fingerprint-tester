/**
 * Available field selectors for fingerprinting rules
 */
export interface SelectorOption {
  value: string;
  label: string;
  description: string;
}

export const SELECTOR_OPTIONS: SelectorOption[] = [
  {
    value: "error.type",
    label: "Error Type",
    description: "Error class/type (e.g., TypeError, DatabaseError)",
  },
  {
    value: "error.value",
    label: "Error Value",
    description: "The error message text",
  },
  {
    value: "transaction",
    label: "Transaction",
    description: "Transaction name (e.g., /api/users)",
  },
  {
    value: "level",
    label: "Level",
    description: "Error level (error, warning, info, etc.)",
  },
  {
    value: "logger",
    label: "Logger",
    description: "Logger name",
  },
  {
    value: "tags[environment]",
    label: "Environment Tag",
    description: "Environment tag value",
  },
  {
    value: "tags[release]",
    label: "Release Tag",
    description: "Release tag value",
  },
  {
    value: "tags[user]",
    label: "User Tag",
    description: "User tag value",
  },
  {
    value: "platform",
    label: "Platform",
    description: "Platform (e.g., javascript, python)",
  },
  {
    value: "message",
    label: "Message",
    description: "Event message",
  },
];

/**
 * Available variables for fingerprint templates
 */
export interface FingerprintVariable {
  variable: string;
  description: string;
}

export const FINGERPRINT_VARIABLES: FingerprintVariable[] = [
  {
    variable: "{{ default }}",
    description: "Use Sentry's default fingerprinting",
  },
  {
    variable: "{{ error.type }}",
    description: "Error type/class name",
  },
  {
    variable: "{{ error.value }}",
    description: "Error message",
  },
  {
    variable: "{{ transaction }}",
    description: "Transaction name",
  },
  {
    variable: "{{ level }}",
    description: "Error level",
  },
  {
    variable: "{{ logger }}",
    description: "Logger name",
  },
  {
    variable: "{{ message }}",
    description: "Event message",
  },
  {
    variable: "{{ platform }}",
    description: "Platform identifier",
  },
];
