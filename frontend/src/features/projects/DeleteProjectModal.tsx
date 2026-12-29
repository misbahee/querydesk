"use client";

import { useCallback, useId, useState } from "react";

import { useDialogModal } from "@/shared/hooks/useDialogModal";
import type { Project } from "./types";

interface DeleteProjectModalProps {
  project: Project | null;
  onClose: () => void;
  onConfirm: (projectId: string) => Promise<void>;
}

/**
 * Native confirmation modal for permanently deleting a Project.
 */
export function DeleteProjectModal({
  project,
  onClose,
  onConfirm,
}: DeleteProjectModalProps) {
  const titleId = useId();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOpen = useCallback(() => {
    setError(null);
  }, []);

  const dialogRef = useDialogModal({
    open: Boolean(project),
    onClose,
    onOpen: handleOpen,
    disableDismiss: deleting,
  });

  async function handleConfirm() {
    if (!project) return;
    setDeleting(true);
    setError(null);
    try {
      await onConfirm(project.id);
      dialogRef.current?.close();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete Project.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto w-full max-w-md rounded-[18px] border border-[var(--qd-ink)]/15 bg-[var(--qd-sheet)] p-6 text-[var(--qd-ink)] shadow-2xl"
    >
      <p className="text-[11px] font-medium tracking-[0.18em] text-[var(--qd-accent)] uppercase">
        Confirm Deletion
      </p>
      <h2 id={titleId} className="font-editorial mt-1 text-2xl font-normal">
        Delete “{project?.name}”?
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--qd-ink-muted)]">
        This permanently removes the Project, its Preset configuration, and all
        associated Sources, Chunks, and Chat Sessions. This action cannot be
        undone.
      </p>

      {error ? (
        <p role="alert" className="mt-3 text-xs text-[var(--qd-accent)]">
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          disabled={deleting}
          onClick={() => dialogRef.current?.close()}
          className="rounded-full border border-[var(--qd-ink)]/20 px-4 py-2 text-xs text-[var(--qd-ink)]/80 transition hover:border-[var(--qd-ink)]/50 hover:text-[var(--qd-ink)] disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={deleting}
          onClick={handleConfirm}
          className="rounded-full bg-[var(--qd-accent)] px-5 py-2 text-xs font-medium text-[var(--qd-ink)] transition hover:brightness-90 disabled:opacity-60"
        >
          {deleting ? "Deleting..." : "Delete Project"}
        </button>
      </div>
    </dialog>
  );
}
