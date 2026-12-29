"use client";

import { useCallback, useId, useState } from "react";
import type { FormEvent } from "react";

import { useDialogModal } from "@/shared/hooks/useDialogModal";

interface NewProjectModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: { name: string; description: string | null }) => Promise<unknown>;
}

/**
 * Native modal dialog for creating a new Project with Recommended defaults.
 */
export function NewProjectModal({
  open,
  onClose,
  onSubmit,
}: NewProjectModalProps) {
  const titleId = useId();
  const nameInputId = useId();
  const descInputId = useId();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOpen = useCallback(() => {
    setError(null);
  }, []);

  const dialogRef = useDialogModal({
    open,
    onClose,
    onOpen: handleOpen,
    dismissOnBackdrop: true,
    disableDismiss: submitting,
  });

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Project title is required.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        name: trimmedName,
        description: description.trim() || null,
      });
      setName("");
      setDescription("");
      dialogRef.current?.close();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create Project.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto w-full max-w-md rounded-[18px] border border-[var(--qd-ink)]/15 bg-[var(--qd-sheet)] p-6 text-[var(--qd-ink)] shadow-2xl"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium tracking-[0.18em] text-[var(--qd-accent)] uppercase">
            New Project
          </p>
          <h2 id={titleId} className="font-editorial mt-1 text-2xl font-normal">
            Create a Project
          </h2>
        </div>
        <button
          type="button"
          disabled={submitting}
          onClick={() => dialogRef.current?.close()}
          aria-label="Close new project modal"
          className="rounded-full border border-[var(--qd-ink)]/20 px-3 py-1 text-xs text-[var(--qd-ink)]/80 transition hover:border-[var(--qd-ink)]/50 hover:text-[var(--qd-ink)] disabled:opacity-50"
        >
          Close
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor={nameInputId}
            className="mb-1.5 block text-xs font-medium tracking-wide text-[var(--qd-ink)]/80 uppercase"
          >
            Title
          </label>
          <input
            id={nameInputId}
            type="text"
            required
            maxLength={200}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Q4 Earnings & SEC Filings"
            className="w-full rounded-xl border border-[var(--qd-ink)]/15 bg-[var(--qd-paper)] px-3.5 py-2.5 text-sm text-[var(--qd-ink)] placeholder:text-[var(--qd-ink-muted)]/60 focus:border-[var(--qd-accent)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={descInputId}
            className="mb-1.5 block text-xs font-medium tracking-wide text-[var(--qd-ink)]/80 uppercase"
          >
            Description <span className="text-[var(--qd-ink-muted)]">(Optional)</span>
          </label>
          <textarea
            id={descInputId}
            rows={3}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief notes on the Sources and questions for this Project..."
            className="w-full resize-none rounded-xl border border-[var(--qd-ink)]/15 bg-[var(--qd-paper)] px-3.5 py-2.5 text-sm text-[var(--qd-ink)] placeholder:text-[var(--qd-ink-muted)]/60 focus:border-[var(--qd-accent)] focus:outline-none"
          />
        </div>

        {error ? (
          <p role="alert" className="text-xs text-[var(--qd-accent)]">
            {error}
          </p>
        ) : null}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={submitting}
            onClick={() => dialogRef.current?.close()}
            className="rounded-full border border-[var(--qd-ink)]/20 px-4 py-2 text-xs text-[var(--qd-ink)]/80 transition hover:border-[var(--qd-ink)]/50 hover:text-[var(--qd-ink)] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-[var(--qd-accent)] px-5 py-2 text-xs font-medium text-[var(--qd-ink)] transition hover:brightness-90 disabled:opacity-60"
          >
            {submitting ? "Creating..." : "Create Project"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
