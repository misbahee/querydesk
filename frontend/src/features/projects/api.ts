import { apiRequest } from "@/shared/api/client";
import type { Project, ProjectCreateInput } from "./types";

/**
 * Fetch all Projects owned by the authenticated User.
 */
export function listProjects(token: string | null): Promise<Project[]> {
  return apiRequest<Project[]>("/projects", {
    method: "GET",
    token,
    requireAuth: true,
  });
}

/**
 * Create a new Project and provision its default Recommended settings.
 */
export function createProject(
  input: ProjectCreateInput,
  token: string | null,
): Promise<Project> {
  return apiRequest<Project>("/projects", {
    method: "POST",
    token,
    requireAuth: true,
    body: JSON.stringify(input),
  });
}

/**
 * Fetch a single Project by ID for the authenticated User.
 */
export function getProject(
  projectId: string,
  token: string | null,
): Promise<Project> {
  return apiRequest<Project>(`/projects/${encodeURIComponent(projectId)}`, {
    method: "GET",
    token,
    requireAuth: true,
  });
}

/**
 * Delete an owned Project and cascade its settings and owned Project data.
 */
export function deleteProject(
  projectId: string,
  token: string | null,
): Promise<void> {
  return apiRequest<void>(`/projects/${encodeURIComponent(projectId)}`, {
    method: "DELETE",
    token,
    requireAuth: true,
  });
}
