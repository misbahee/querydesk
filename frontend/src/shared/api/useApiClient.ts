"use client";

import { useAuth } from "@clerk/nextjs";
import { useCallback } from "react";

import {
  apiRequest,
  type ApiClient,
  type AuthenticatedRequestOptions,
} from "./client";

/**
 * Return a bound request helper that injects the active Clerk Bearer token
 * and enforces authentication on every call.
 */
export function useApiClient(): ApiClient {
  const { getToken } = useAuth();

  return useCallback(
    async <T>(
      path: string,
      options: AuthenticatedRequestOptions = {},
    ): Promise<T> => {
      const token = await getToken();
      return apiRequest<T>(path, {
        ...options,
        token,
        requireAuth: true,
      });
    },
    [getToken],
  );
}
