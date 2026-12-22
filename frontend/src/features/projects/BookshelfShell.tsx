"use client";

import { useState } from "react";

import { SignInModal } from "@/shared/components/SignInModal";
import { DEMO_VOLUMES, type DemoVolume } from "./demoVolumes";

/**
 * Nocturnal Editorial Archive 3D bookshelf shell for logged-out demo volumes.
 */
export function BookshelfShell() {
  const [selectedVolume, setSelectedVolume] = useState<DemoVolume | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const openSignIn = (volume: DemoVolume | null = null) => {
    setSelectedVolume(volume);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[var(--qd-paper)] text-[var(--qd-ink)]">
      <header className="border-b border-[var(--qd-rule)] bg-[var(--qd-sheet)]/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span
              className="h-2.5 w-2.5 rounded-full bg-[var(--qd-accent)]"
              aria-hidden="true"
            />
            <span className="font-editorial text-xl tracking-tight">QueryDesk</span>
            <span className="hidden rounded-full border border-[var(--qd-rule)] px-2.5 py-0.5 text-[10px] tracking-[0.16em] text-[var(--qd-ink-muted)] uppercase sm:inline-block">
              Demo Archive
            </span>
          </div>

          <button
            type="button"
            onClick={() => openSignIn(null)}
            className="rounded-full bg-[var(--qd-accent)] px-4 py-2 text-xs font-medium tracking-[0.12em] text-[var(--qd-ink)] uppercase transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--qd-accent)]"
          >
            Sign In
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <section className="max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.2em] text-[var(--qd-accent)] uppercase">
            Nocturnal Editorial Archive
          </p>
          <h1 className="font-editorial mt-3 text-4xl leading-tight font-normal sm:text-5xl">
            Private shelves for deep document intelligence.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--qd-ink)]/75">
            Inspect every stage from Source ingestion to vector index, compare
            retrieval presets, and ask grounded questions with streaming
            citations. Select a demo volume below to sign in and open your
            Project.
          </p>
        </section>

        <section aria-label="Demo Project Bookshelf" className="mt-14">
          <div className="relative [perspective:1400px]">
            <div className="relative z-10 grid grid-cols-1 gap-7 px-2 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {DEMO_VOLUMES.map((volume, idx) => (
                <div
                  key={volume.id}
                  className="group [perspective:900px]"
                >
                  <button
                    type="button"
                    onClick={() => openSignIn(volume)}
                    style={{ backgroundColor: volume.spineColor }}
                    className={`relative flex min-h-[300px] w-full flex-col justify-between rounded-r-xl rounded-l-sm border border-[var(--qd-ink)]/14 p-6 text-left shadow-[-10px_22px_36px_rgba(0,0,0,0.62)] transition-all duration-300 ease-out [transform-style:preserve-3d] hover:[transform:rotateY(0deg)_translateY(-12px)_translateZ(20px)] hover:border-[var(--qd-accent)]/75 focus-visible:[transform:rotateY(0deg)_translateY(-12px)_translateZ(20px)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--qd-accent)] motion-reduce:transition-none motion-reduce:transform-none ${
                      idx % 2 === 0
                        ? "[transform:rotateY(-11deg)]"
                        : "[transform:rotateY(-7deg)]"
                    }`}
                  >
                    {/* 3D Book Spine */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 -left-3 w-3 origin-right rounded-l-sm border-y border-l border-[var(--qd-ink)]/15 bg-black/55 [transform:rotateY(-75deg)]"
                    />
                    {/* Top Page Block */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2 right-2 left-1 h-2 origin-bottom rounded-t-sm border-t border-x border-[var(--qd-ink)]/15 bg-gradient-to-b from-[#d8cfc2]/25 to-[#8f8477]/15 [transform:rotateX(70deg)]"
                    />

                    <div className="flex items-center justify-between text-[10px] tracking-[0.18em] text-[var(--qd-ink-muted)] uppercase">
                      <span>{volume.index}</span>
                      <span>{volume.preset}</span>
                    </div>

                    <div className="my-6 border-l-2 border-[var(--qd-accent)]/80 pl-4">
                      <h2 className="font-editorial text-2xl leading-snug font-normal text-[var(--qd-ink)] group-hover:text-white">
                        {volume.title}
                      </h2>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--qd-ink)]/65">
                        {volume.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-[var(--qd-ink)]/10 pt-4 text-[11px] text-[var(--qd-ink-muted)]">
                      <span>{volume.year}</span>
                      <span className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none">
                        {volume.sourcesCount} Sources →
                      </span>
                    </div>
                  </button>
                </div>
              ))}
            </div>

            {/* 3D Shelf Ledge */}
            <div aria-hidden="true" className="pointer-events-none relative -mt-2">
              <div className="mx-1 h-5 origin-top rounded-t-sm border-t border-[var(--qd-ink)]/15 bg-gradient-to-b from-[#2c2420] to-[#1d1714] [transform:perspective(800px)_rotateX(52deg)]" />
              <div className="h-3.5 w-full rounded-b-md border-y border-[var(--qd-ink)]/12 bg-gradient-to-r from-[#181311] via-[#2b221e] to-[#181311] shadow-[0_18px_36px_rgba(0,0,0,0.75)]" />
            </div>
          </div>
        </section>
      </main>

      <SignInModal
        open={modalOpen}
        volumeTitle={selectedVolume?.title ?? null}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
