"use client";

import Link from "next/link";
import { useEffect } from "react";

import { FullScreenState } from "@/shared/components/FullScreenState";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <FullScreenState>
      <div
        role="alert"
        className="w-full rounded-2xl border border-[var(--qd-accent)]/40 bg-[var(--qd-sheet)] px-6 py-8"
      >
        <p className="qd-lbl text-[var(--qd-accent)]">Archive Error</p>
        <h1 className="font-editorial mt-2 text-3xl font-normal">
          Something went wrong
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--qd-ink-muted)]">
          An unexpected error occurred while opening this page.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="qd-lbl qd-pill-btn qd-pill-primary cursor-pointer"
          >
            TRY AGAIN
          </button>
          <Link
            href="/"
            className="qd-lbl qd-pill-btn text-[var(--qd-ink)]"
          >
            RETURN TO BOOKSHELF
          </Link>
        </div>
      </div>
    </FullScreenState>
  );
}
