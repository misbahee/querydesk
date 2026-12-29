"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { ReactNode } from "react";

import { isClerkConfigured } from "@/shared/components/ClerkConfigNotice";
import { SignInModal } from "@/shared/components/SignInModal";
import { DeleteProjectModal } from "./DeleteProjectModal";
import {
  ARTWORK_CROP,
  ARTWORK_IDS,
  ARTWORK_SHEETS,
  DEMO_VOLUMES,
  type DemoVolume,
} from "./demoVolumes";
import { type BookshelfItem, EndlessBookshelf } from "./EndlessBookshelf";
import { NewProjectModal } from "./NewProjectModal";
import type { Project } from "./types";
import { useProjects } from "./useProjects";

function BrandLockup() {
  return (
    <>
      <span className="font-editorial text-[17px] leading-none font-bold tracking-[0.06em] sm:text-[22px]">
        QueryDesk
      </span>
      <span className="text-[7.5px] leading-none font-semibold tracking-[0.34em] uppercase sm:text-[9px]">
        RAG ARCHIVE
      </span>
    </>
  );
}

function ArchiveChrome({
  left,
  right,
  footerLeft,
}: {
  left: ReactNode;
  right: ReactNode;
  footerLeft: string;
}) {
  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 grid h-16 grid-cols-[1fr_auto_1fr] items-center px-4 sm:h-[84px] sm:px-8">
        <div className="pointer-events-auto flex items-center gap-2 justify-self-start">
          {left}
        </div>
        <Link
          href="/"
          className="pointer-events-auto flex flex-col items-center gap-1 justify-self-center text-[var(--qd-accent)]"
          aria-label="QueryDesk"
        >
          <BrandLockup />
        </Link>
        <div className="pointer-events-auto flex items-center gap-2 justify-self-end">
          {right}
        </div>
      </header>

      <footer className="pointer-events-none fixed inset-x-4 bottom-[18px] z-30 flex items-center justify-between sm:inset-x-8 sm:bottom-[26px]">
        <span className="qd-lbl text-[var(--qd-ink)]/85">{footerLeft}</span>
        <span className="qd-lbl pointer-events-auto text-[var(--qd-ink)]">
          <a
            href="https://github.com/misbahee/querydesk"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[var(--qd-accent)]"
          >
            GITHUB
          </a>
        </span>
      </footer>
    </>
  );
}

function DemoVolumeDetail({
  volume,
  onClose,
  onSignIn,
}: {
  volume: DemoVolume;
  onClose: () => void;
  onSignIn: () => void;
}) {
  const [sheetKey, x, y, cw, ch] = ARTWORK_CROP[`cover-${volume.id}`];
  const sheet = ARTWORK_SHEETS[sheetKey];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={volume.title}
      className="fixed inset-0 z-50 overflow-y-auto bg-[var(--qd-sheet)] text-[var(--qd-ink)]"
    >
      <button
        type="button"
        onClick={onClose}
        className="qd-lbl qd-pill-btn absolute top-5 left-4 z-10 cursor-pointer text-[var(--qd-ink)] sm:top-[31px] sm:left-8"
      >
        CLOSE
      </button>
      <div className="pointer-events-none absolute inset-x-0 top-0 flex h-16 flex-col items-center justify-center gap-1 text-[var(--qd-accent)] sm:h-[84px]">
        <BrandLockup />
      </div>

      <div className="grid min-h-full w-full grid-cols-1 items-center gap-6 px-6 pt-24 pb-12 lg:grid-cols-2 lg:gap-[4vw] lg:px-[7vw] lg:pt-28">
        <div className="flex max-w-[520px] flex-col items-start gap-4">
          <span className="qd-lbl font-medium text-[var(--qd-accent)]">
            {volume.subtitle} / {volume.preset}
          </span>
          <h2 className="font-editorial text-4xl leading-none font-normal tracking-[-0.025em] sm:text-6xl">
            {volume.title}
          </h2>
          <span className="qd-lbl text-[var(--qd-ink-muted)]">{volume.meta}</span>
          <p className="font-editorial max-w-[42ch] text-base leading-relaxed text-[var(--qd-ink)] sm:text-[17px]">
            {volume.description}
          </p>
          <p className="font-editorial text-sm text-[var(--qd-ink-muted)] italic">
            Demo volume · Sign in to open or create your own Project.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="qd-lbl mt-2 inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[var(--qd-accent)] px-6 text-[var(--qd-accent)] transition hover:bg-[var(--qd-accent)] hover:text-white"
          >
            SIGN IN TO OPEN PROJECT
          </button>
        </div>

        <div className="order-first flex h-[46svh] items-center justify-center lg:order-none lg:h-[78vh]">
          <svg
            className="h-full max-w-full rounded-[3px] shadow-2xl"
            viewBox="0 0 474 846"
            aria-hidden="true"
          >
            <image
              href={sheet.url}
              x={(-x * 474) / cw}
              y={(-y * 846) / ch}
              width={(sheet.w * 474) / cw}
              height={(sheet.h * 846) / ch}
              preserveAspectRatio="none"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

function DemoBookshelfView({
  onBackToEmpty,
}: {
  onBackToEmpty?: () => void;
}) {
  const [selectedVolume, setSelectedVolume] = useState<DemoVolume | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const items = useMemo<BookshelfItem[]>(
    () =>
      DEMO_VOLUMES.map((vol) => ({
        id: vol.id,
        artworkId: vol.id,
        title: vol.title,
        subtitle: vol.subtitle,
        preset: vol.preset,
        metaLine: vol.year,
        category: vol.category,
      })),
    [],
  );

  const openSignIn = () => {
    setSelectedVolume(null);
    setModalOpen(true);
  };

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[var(--qd-paper)] text-[var(--qd-ink)]">
      <ArchiveChrome
        left={
          onBackToEmpty ? (
            <button
              type="button"
              onClick={onBackToEmpty}
              className="qd-lbl qd-pill-btn cursor-pointer text-[var(--qd-ink)]"
            >
              EMPTY SHELF
            </button>
          ) : (
            <button
              type="button"
              onClick={openSignIn}
              className="qd-lbl qd-pill-btn cursor-pointer text-[var(--qd-ink)]"
            >
              SIGN IN
            </button>
          )
        }
        right={
          <button
            type="button"
            onClick={openSignIn}
            className="qd-lbl qd-pill-btn qd-pill-primary hidden cursor-pointer sm:inline-flex"
          >
            + NEW PROJECT
          </button>
        }
        footerLeft="© QUERYDESK ARCHIVE · DEMO MODE"
      />

      <EndlessBookshelf
        items={items}
        initialIndex={6}
        onOpenItem={(item) => {
          const vol = DEMO_VOLUMES.find((v) => v.id === item.id) ?? null;
          setSelectedVolume(vol);
        }}
      />

      {selectedVolume ? (
        <DemoVolumeDetail
          volume={selectedVolume}
          onClose={() => setSelectedVolume(null)}
          onSignIn={() => setModalOpen(true)}
        />
      ) : null}

      <SignInModal
        open={modalOpen}
        volumeTitle={selectedVolume?.title ?? null}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}

function AuthenticatedBookshelf() {
  const router = useRouter();
  const {
    isLoaded,
    isSignedIn,
    projects,
    loading,
    error,
    retry,
    addProject,
    removeProject,
  } = useProjects();
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [showDemo, setShowDemo] = useState(false);
  const [focusProjectId, setFocusProjectId] = useState<string | null>(null);

  const items = useMemo<BookshelfItem[]>(
    () =>
      projects.map((project, index) => ({
        id: project.id,
        artworkId: ARTWORK_IDS[index % ARTWORK_IDS.length],
        title: project.name,
        subtitle: `${project.settings.agent_type.replaceAll("_", " ")} · ${project.settings.rag_strategy.replaceAll("_", " ")}`,
        preset: project.settings.preset.replaceAll("_", " "),
        metaLine: project.description?.trim()
          ? project.description.trim().slice(0, 56)
          : "OPEN PROJECT",
        category:
          project.settings.agent_type === "agentic_rag"
            ? "agentic"
            : index === 0
              ? "recent"
              : "simple",
      })),
    [projects],
  );

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--qd-paper)] text-sm text-[var(--qd-ink-muted)]">
        Opening archive...
      </div>
    );
  }

  if (!isSignedIn) {
    return <DemoBookshelfView />;
  }

  if (showDemo && projects.length === 0) {
    return <DemoBookshelfView onBackToEmpty={() => setShowDemo(false)} />;
  }

  const projectById = (id: string) => projects.find((p) => p.id === id) ?? null;

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[var(--qd-paper)] text-[var(--qd-ink)]">
      <ArchiveChrome
        left={<UserButton />}
        right={
          <button
            type="button"
            onClick={() => setNewModalOpen(true)}
            className="qd-lbl qd-pill-btn qd-pill-primary cursor-pointer"
          >
            + NEW PROJECT
          </button>
        }
        footerLeft={`© QUERYDESK ARCHIVE · ${projects.length} ${projects.length === 1 ? "PROJECT" : "PROJECTS"}`}
      />

      {error ? (
        <div className="flex h-full flex-col items-center justify-center px-6 text-center">
          <div
            role="alert"
            className="max-w-md rounded-2xl border border-[var(--qd-accent)]/40 bg-[var(--qd-sheet)] px-6 py-5"
          >
            <p className="qd-lbl text-[var(--qd-accent)]">Archive Error</p>
            <p className="mt-2 text-sm text-[var(--qd-ink)]">{error}</p>
            <button
              type="button"
              onClick={retry}
              className="qd-lbl qd-pill-btn qd-pill-primary mt-5 cursor-pointer"
            >
              RETRY
            </button>
          </div>
        </div>
      ) : loading ? (
        <div className="flex h-full items-center justify-center text-sm text-[var(--qd-ink-muted)]">
          Loading your Projects...
        </div>
      ) : projects.length === 0 ? (
        <section
          aria-label="Empty Bookshelf"
          className="flex h-full flex-col items-center justify-center px-6 text-center"
        >
          <div className="mb-7 h-px w-[min(72vw,520px)] bg-[var(--qd-ink)]/20" />
          <h1 className="font-editorial text-4xl font-normal sm:text-[46px]">
            Your archive is empty
          </h1>
          <p className="qd-lbl mt-3 text-[var(--qd-ink-muted)]">
            CREATE YOUR FIRST PROJECT VOLUME TO BEGIN INDEXING
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setNewModalOpen(true)}
              className="qd-lbl h-9 cursor-pointer rounded-full border border-[var(--qd-accent)] bg-[var(--qd-accent)] px-5 text-white transition hover:bg-[#b92d21]"
            >
              + NEW PROJECT
            </button>
            <button
              type="button"
              onClick={() => setShowDemo(true)}
              className="qd-lbl h-9 cursor-pointer rounded-full border border-[var(--qd-ink)]/35 px-5 text-[var(--qd-ink)] transition hover:bg-[var(--qd-ink)]/8"
            >
              VIEW DEMO SHELF
            </button>
          </div>
        </section>
      ) : (
        <EndlessBookshelf
          items={items}
          initialIndex={0}
          focusId={focusProjectId}
          onOpenItem={(item) => router.push(`/projects/${item.id}`)}
          onDeleteItem={(item) => {
            const target = projectById(item.id);
            if (target) setDeleteTarget(target);
          }}
        />
      )}

      <NewProjectModal
        open={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        onSubmit={async (input) => {
          const created = await addProject(input);
          setFocusProjectId(created.id);
        }}
      />

      <DeleteProjectModal
        project={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={removeProject}
      />
    </div>
  );
}

/**
 * Interactive endless 3D Projects Bookshelf for demo visitors and signed-in Users.
 */
export function BookshelfShell() {
  if (!isClerkConfigured) {
    return <DemoBookshelfView />;
  }
  return <AuthenticatedBookshelf />;
}
