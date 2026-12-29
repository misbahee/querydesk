import Link from "next/link";

import { FullScreenState } from "@/shared/components/FullScreenState";

export default function NotFound() {
  return (
    <FullScreenState>
      <div className="w-full rounded-2xl border border-[var(--qd-ink)]/15 bg-[var(--qd-sheet)] px-6 py-8">
        <p className="qd-lbl text-[var(--qd-accent)]">404 · Not Found</p>
        <h1 className="font-editorial mt-2 text-3xl font-normal">
          Page not found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--qd-ink-muted)]">
          The page or Project you are looking for does not exist in this archive.
        </p>
        <Link
          href="/"
          className="qd-lbl qd-pill-btn mt-6 inline-flex text-[var(--qd-ink)]"
        >
          ← RETURN TO BOOKSHELF
        </Link>
      </div>
    </FullScreenState>
  );
}
