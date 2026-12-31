import type { ApiClient } from "@/shared/api/client";
import type { Project, ProjectCreateInput } from "./types";

/**
 * Fetch all Projects owned by the authenticated User.
 */
export function listProjects(request: ApiClient): Promise<Project[]> {
  return request<Project[]>("/projects", { method: "GET" });
}

/**
 * Create a new Project and provision its default Recommended settings.
 */
export function createProject(
  request: ApiClient,
  input: ProjectCreateInput,
): Promise<Project> {
  return request<Project>("/projects", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

/**
 * Fetch a single Project by ID for the authenticated User.
 */
export function getProject(
  request: ApiClient,
  projectId: string,
): Promise<Project> {
  return request<Project>(`/projects/${encodeURIComponent(projectId)}`, {
    method: "GET",
  });
}

/**
 * Delete an owned Project and cascade its settings and owned Project data.
 */
export function deleteProject(
  request: ApiClient,
  projectId: string,
): Promise<void> {
  return request<void>(`/projects/${encodeURIComponent(projectId)}`, {
    method: "DELETE",
  });
}
