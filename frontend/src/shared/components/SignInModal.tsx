"use client";

import { SignIn } from "@clerk/nextjs";
import Link from "next/link";
import { useId } from "react";

import { env } from "@/shared/config/env";
import { useDialogModal } from "@/shared/hooks/useDialogModal";
import { ClerkConfigNotice } from "./ClerkConfigNotice";
import { clerkArchiveAppearance } from "./clerkAppearance";

interface SignInModalProps {
  open: boolean;
  volumeTitle?: string | null;
  onClose: () => void;
}

/**
 * Native modal dialog prompting visitors to sign in with Clerk.
 */
export function SignInModal({ open, volumeTitle, onClose }: SignInModalProps) {
  const titleId = useId();

  const dialogRef = useDialogModal({
    open,
    onClose,
    dismissOnBackdrop: true,
  });

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto w-full max-w-md rounded-[18px] border border-[var(--qd-ink)]/15 bg-[var(--qd-sheet)] p-6 text-[var(--qd-ink)] shadow-2xl"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium tracking-[0.18em] text-[var(--qd-accent)] uppercase">
            Demo Archive · Authentication Required
          </p>
          <h1 id={titleId} className="font-editorial mt-1 text-2xl font-normal">
            {volumeTitle ? `Sign in to open “${volumeTitle}”` : "Sign in to QueryDesk"}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close sign-in modal"
          className="rounded-full border border-[var(--qd-ink)]/20 px-3 py-1 text-xs text-[var(--qd-ink)]/80 transition hover:border-[var(--qd-ink)]/50 hover:text-[var(--qd-ink)]"
        >
          Close
        </button>
      </div>

      {env.isClerkConfigured ? (
        <div className="flex flex-col items-center gap-4">
          <SignIn
            routing="hash"
            signUpUrl="/sign-up"
            fallbackRedirectUrl="/"
            appearance={clerkArchiveAppearance}
          />
          <p className="text-xs text-[var(--qd-ink-muted)]">
            New to QueryDesk?{" "}
            <Link
              href="/sign-up"
              onClick={() => dialogRef.current?.close()}
              className="font-medium text-[var(--qd-ink)] underline decoration-[var(--qd-accent)] underline-offset-4 transition hover:text-[var(--qd-accent)]"
            >
              Create an account
            </Link>
          </p>
        </div>
      ) : (
        <ClerkConfigNotice message="Sign in with Clerk to create private Projects, upload Sources, and query your archive with streaming citations.">
          <div className="flex items-center justify-end gap-3 pt-1">
            <Link
              href="/sign-up"
              onClick={() => dialogRef.current?.close()}
              className="rounded-full border border-[var(--qd-ink)]/25 px-4 py-1.5 text-xs text-[var(--qd-ink)] transition hover:border-[var(--qd-ink)]/55"
            >
              Sign Up Page
            </Link>
            <Link
              href="/sign-in"
              onClick={() => dialogRef.current?.close()}
              className="rounded-full bg-[var(--qd-accent)] px-4 py-1.5 text-xs font-medium text-[var(--qd-ink)] transition hover:brightness-90"
            >
              Sign In Page
            </Link>
          </div>
        </ClerkConfigNotice>
      )}
    </dialog>
  );
}
