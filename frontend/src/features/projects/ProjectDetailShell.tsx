"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";

import { ClerkConfigNotice } from "@/shared/components/ClerkConfigNotice";
import { FullScreenState } from "@/shared/components/FullScreenState";
import { env } from "@/shared/config/env";
import { useProject } from "./useProjects";

function AuthenticatedProjectDetail({ projectId }: { projectId: string }) {
  const { isLoaded, isSignedIn, project, loading, error } =
    useProject(projectId);

  if (!isLoaded || loading) {
    return <FullScreenState description="Opening project..." />;
  }

  if (!isSignedIn) {
    return (
      <FullScreenState
        title="Sign in required"
        description="Return to the bookshelf to sign in and open your Projects."
      >
        <Link
          href="/"
          className="inline-flex rounded-full bg-[var(--qd-accent)] px-5 py-2 text-xs font-medium text-[var(--qd-ink)]"
        >
          Back to Bookshelf
        </Link>
      </FullScreenState>
    );
  }

  if (error || !project) {
    return (
      <FullScreenState
        label="Archive Unavailable"
        title={error ?? "Project not found"}
      >
        <Link
          href="/"
          className="inline-flex rounded-full border border-[var(--qd-ink)]/20 px-5 py-2 text-xs text-[var(--qd-ink)] transition hover:border-[var(--qd-ink)]/50"
        >
          ← Return to Bookshelf
        </Link>
      </FullScreenState>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--qd-paper)] text-[var(--qd-ink)]">
      <header className="border-b border-[var(--qd-ink)]/10 bg-[var(--qd-sheet)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 flex-wrap items-center gap-3 sm:gap-4">
            <Link
              href="/"
              className="rounded-full border border-[var(--qd-ink)]/20 px-3.5 py-1.5 text-xs text-[var(--qd-ink)]/80 transition hover:border-[var(--qd-ink)]/50 hover:text-[var(--qd-ink)]"
            >
              ← Bookshelf
            </Link>
            <div>
              <h1 className="font-editorial text-2xl font-normal">
                {project.name}
              </h1>
              {project.description ? (
                <p className="text-xs text-[var(--qd-ink-muted)]">
                  {project.description}
                </p>
              ) : null}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-[var(--qd-ink)]/20 px-3 py-1 text-[11px] tracking-[0.14em] text-[var(--qd-ink)]/80 uppercase">
              Preset: {project.settings.preset}
            </span>
            <UserButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="rounded-[18px] border border-[var(--qd-ink)]/15 bg-[var(--qd-sheet)] p-8">
          <p className="text-[11px] font-medium tracking-[0.2em] text-[var(--qd-accent)] uppercase">
            Open-Book Project
          </p>
          <h2 className="font-editorial mt-2 text-3xl font-normal">
            {project.name}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--qd-ink-muted)]">
            Project provisioned with{" "}
            <span className="text-[var(--qd-ink)]">{project.settings.preset}</span>{" "}
            Preset ({project.settings.rag_strategy} retrieval,{" "}
            {project.settings.agent_type} agent mode). Sources, Settings, and
            Chat Sessions will appear here.
          </p>
        </div>
      </main>
    </div>
  );
}

/**
 * Open-Book Project detail view for /projects/[projectId].
 */
export function ProjectDetailShell({ projectId }: { projectId: string }) {
  if (!env.isClerkConfigured) {
    return (
      <FullScreenState title="Authentication Required">
        <ClerkConfigNotice message="Configure Clerk authentication to open Projects.">
          <Link
            href="/"
            className="inline-flex rounded-full border border-[var(--qd-ink)]/20 px-5 py-2 text-xs text-[var(--qd-ink)] transition hover:border-[var(--qd-ink)]/50"
          >
            ← Back to Bookshelf
          </Link>
        </ClerkConfigNotice>
      </FullScreenState>
    );
  }

  return <AuthenticatedProjectDetail projectId={projectId} />;
}
