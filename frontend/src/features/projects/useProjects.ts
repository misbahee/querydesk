"use client";

import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import { useApiClient } from "@/shared/api/useApiClient";
import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
} from "./api";
import type { ProjectCreateInput } from "./types";

/**
 * Shared TanStack Query cache keys for Project server state, scoped by User ID.
 */
export const projectKeys = {
  all: (userId: string | null | undefined) =>
    ["projects", userId ?? "anonymous"] as const,
  list: (userId: string | null | undefined) =>
    [...projectKeys.all(userId), "list"] as const,
  detail: (userId: string | null | undefined, projectId: string) =>
    [...projectKeys.all(userId), "detail", projectId] as const,
};

function toErrorMessage(error: unknown, fallback: string): string | null {
  if (!error) return null;
  return error instanceof Error ? error.message : fallback;
}

function useProjectQueryContext() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const request = useApiClient();
  const signedIn = Boolean(isSignedIn);
  const canQuery = isLoaded && signedIn;

  const mapState = (isPending: boolean, error: unknown, fallback: string) => ({
    isLoaded,
    isSignedIn: signedIn,
    loading: !isLoaded || (signedIn && isPending),
    error: signedIn ? toErrorMessage(error, fallback) : null,
  });

  return { userId, canQuery, request, mapState };
}

/**
 * Manage the authenticated User's Projects list, creation, and deletion via TanStack Query.
 */
export function useProjects() {
  const { userId, canQuery, request, mapState } = useProjectQueryContext();
  const queryClient = useQueryClient();

  const invalidateProjects = useCallback(() => {
    return queryClient.invalidateQueries({ queryKey: projectKeys.all(userId) });
  }, [queryClient, userId]);

  const projectsQuery = useQuery({
    queryKey: projectKeys.list(userId),
    queryFn: () => listProjects(request),
    enabled: canQuery,
  });

  const createMutation = useMutation({
    mutationFn: (input: ProjectCreateInput) => createProject(request, input),
    onSuccess: invalidateProjects,
  });

  const deleteMutation = useMutation({
    mutationFn: (projectId: string) => deleteProject(request, projectId),
    onSuccess: invalidateProjects,
  });

  const retry = useCallback(() => {
    void projectsQuery.refetch();
  }, [projectsQuery]);

  const state = mapState(
    projectsQuery.isPending,
    projectsQuery.error,
    "Failed to load Projects.",
  );

  return {
    ...state,
    projects: state.isSignedIn ? (projectsQuery.data ?? []) : [],
    retry,
    addProject: createMutation.mutateAsync,
    removeProject: deleteMutation.mutateAsync,
  };
}

/**
 * Load a single Project by ID for the authenticated User via TanStack Query.
 */
export function useProject(projectId: string) {
  const { userId, canQuery, request, mapState } = useProjectQueryContext();

  const projectQuery = useQuery({
    queryKey: projectKeys.detail(userId, projectId),
    queryFn: () => getProject(request, projectId),
    enabled: canQuery && Boolean(projectId),
  });

  const state = mapState(
    projectQuery.isPending,
    projectQuery.error,
    "Failed to load Project.",
  );

  return {
    ...state,
    project: state.isSignedIn ? (projectQuery.data ?? null) : null,
  };
}
