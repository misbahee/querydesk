const rawApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
const rawClerkPublishableKey =
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() || undefined;

/**
 * Centralized public frontend environment configuration.
 * Keep literal process.env accesses here so Next.js inlines them in client bundles.
 */
export const env = {
  /** Base URL for the QueryDesk FastAPI backend API (no trailing slash). */
  get apiBaseUrl(): string {
    if (rawApiUrl) {
      return rawApiUrl.replace(/\/+$/, "");
    }
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "NEXT_PUBLIC_API_URL must be configured in production.",
      );
    }
    return "http://localhost:8000/api/v1";
  },
  /** Clerk publishable key when authentication is configured. */
  clerkPublishableKey: rawClerkPublishableKey,
  /** Whether Clerk authentication is configured in the environment. */
  isClerkConfigured: Boolean(rawClerkPublishableKey),
} as const;
