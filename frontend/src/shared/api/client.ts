import { env } from "@/shared/config/env";

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export interface ApiRequestOptions extends RequestInit {
  token?: string | null;
  requireAuth?: boolean;
}

export type AuthenticatedRequestOptions = Omit<
  ApiRequestOptions,
  "token" | "requireAuth"
>;

export type ApiClient = <T>(
  path: string,
  options?: AuthenticatedRequestOptions,
) => Promise<T>;

/**
 * Perform a typed JSON request against the QueryDesk FastAPI backend.
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { token, requireAuth = false, headers, ...rest } = options;
  if (requireAuth && !token) {
    throw new ApiError("Authentication required. Please sign in again.", 401);
  }

  const mergedHeaders = new Headers(headers);
  if (!mergedHeaders.has("Content-Type") && rest.body) {
    mergedHeaders.set("Content-Type", "application/json");
  }
  if (token) {
    mergedHeaders.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    ...rest,
    headers: mergedHeaders,
  });

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => null)) as {
      detail?: string;
    } | null;
    throw new ApiError(
      errorBody?.detail ?? `Request failed (${response.status})`,
      response.status,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
