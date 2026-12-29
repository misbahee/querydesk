"use client";

import { useAuth } from "@clerk/nextjs";
import { useCallback, useEffect, useState } from "react";

import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
} from "./api";
import type { Project, ProjectCreateInput } from "./types";

/**
 * Manage the authenticated User's Projects list, creation, and deletion.
 */
export function useProjects() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setProjects([]);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const token = await getToken();
        const items = await listProjects(token);
        if (!cancelled) setProjects(items);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load Projects.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, getToken, reloadKey]);

  const addProject = useCallback(
    async (input: ProjectCreateInput) => {
      const token = await getToken();
      const created = await createProject(input, token);
      setProjects((prev) => [created, ...prev]);
      return created;
    },
    [getToken],
  );

  const removeProject = useCallback(
    async (projectId: string) => {
      const token = await getToken();
      await deleteProject(projectId, token);
      setProjects((prev) => prev.filter((item) => item.id !== projectId));
    },
    [getToken],
  );

  return {
    isLoaded,
    isSignedIn: Boolean(isSignedIn),
    projects,
    loading,
    error,
    retry,
    addProject,
    removeProject,
  };
}

/**
 * Load a single Project by ID for the authenticated User.
 */
export function useProject(projectId: string) {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setProject(null);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const token = await getToken();
        const data = await getProject(projectId, token);
        if (!cancelled) setProject(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load Project.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, projectId, getToken]);

  return {
    isLoaded,
    isSignedIn: Boolean(isSignedIn),
    project,
    loading,
    error,
  };
}
