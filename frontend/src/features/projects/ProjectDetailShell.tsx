"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";

import { isClerkConfigured } from "@/shared/components/ClerkConfigNotice";
import { useProject } from "./useProjects";

function AuthenticatedProjectDetail({ projectId }: { projectId: string }) {
  const { isLoaded, isSignedIn, project, loading, error } =
    useProject(projectId);

  if (!isLoaded || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--qd-paper)] text-sm text-[var(--qd-ink-muted)]">
        Opening project...
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--qd-paper)] px-6 text-center text-[var(--qd-ink)]">
        <h1 className="font-editorial text-3xl font-normal">
          Sign in required
        </h1>
        <p className="mt-2 text-sm text-[var(--qd-ink-muted)]">
          Return to the bookshelf to sign in and open your Projects.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-full bg-[var(--qd-accent)] px-5 py-2 text-xs font-medium text-[var(--qd-ink)]"
        >
          Back to Bookshelf
        </Link>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--qd-paper)] px-6 text-center text-[var(--qd-ink)]">
        <p className="text-xs tracking-[0.2em] text-[var(--qd-accent)] uppercase">
          Archive Unavailable
        </p>
        <h1 className="font-editorial mt-2 text-3xl font-normal">
          {error ?? "Project not found"}
        </h1>
        <Link
          href="/"
          className="mt-6 rounded-full border border-[var(--qd-ink)]/20 px-5 py-2 text-xs text-[var(--qd-ink)] transition hover:border-[var(--qd-ink)]/50"
        >
          ← Return to Bookshelf
        </Link>
      </div>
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
  if (!isClerkConfigured) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--qd-paper)] px-6 text-center text-[var(--qd-ink)]">
        <h1 className="font-editorial text-3xl font-normal">
          Authentication Required
        </h1>
        <p className="mt-2 text-sm text-[var(--qd-ink-muted)]">
          Configure NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY to open Projects.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-full border border-[var(--qd-ink)]/20 px-5 py-2 text-xs text-[var(--qd-ink)]"
        >
          ← Back to Bookshelf
        </Link>
      </div>
    );
  }

  return <AuthenticatedProjectDetail projectId={projectId} />;
}
