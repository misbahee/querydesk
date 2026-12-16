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
    <div className="min-h-screen bg-[#141110] text-[#EDE6DC]">
      <header className="border-b border-[#EDE6DC]/10 bg-[#1B1715]/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D2372A]" aria-hidden="true" />
            <span className="font-editorial text-xl tracking-tight">QueryDesk</span>
            <span className="hidden rounded-full border border-[#EDE6DC]/15 px-2.5 py-0.5 text-[10px] tracking-[0.16em] text-[#EDE6DC]/65 uppercase sm:inline-block">
              Demo Archive
            </span>
          </div>

          <button
            type="button"
            onClick={() => openSignIn(null)}
            className="rounded-full bg-[#D2372A] px-4 py-2 text-xs font-medium tracking-[0.12em] text-[#EDE6DC] uppercase transition hover:bg-[#b92e22]"
          >
            Sign In
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <section className="max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.2em] text-[#D2372A] uppercase">
            Nocturnal Editorial Archive
          </p>
          <h1 className="font-editorial mt-3 text-4xl leading-tight font-normal sm:text-5xl">
            Private shelves for deep document intelligence.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#EDE6DC]/75">
            Inspect every stage from Source ingestion to vector index, compare
            retrieval presets, and ask grounded questions with streaming
            citations. Select a demo volume below to sign in and open your
            Project.
          </p>
        </section>

        <section aria-label="Demo Project Bookshelf" className="mt-12">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {DEMO_VOLUMES.map((volume) => (
              <button
                key={volume.id}
                type="button"
                onClick={() => openSignIn(volume)}
                style={{ backgroundColor: volume.spineColor }}
                className="group relative flex min-h-[280px] flex-col justify-between rounded-xl border border-[#EDE6DC]/12 p-6 text-left shadow-[0_18px_40px_rgba(0,0,0,0.45)] transition duration-200 hover:-translate-y-1.5 hover:border-[#D2372A]/70"
              >
                <div className="flex items-center justify-between text-[10px] tracking-[0.18em] text-[#EDE6DC]/60 uppercase">
                  <span>{volume.index}</span>
                  <span>{volume.preset}</span>
                </div>

                <div className="my-6 border-l-2 border-[#D2372A]/75 pl-4">
                  <h2 className="font-editorial text-2xl leading-snug font-normal text-[#EDE6DC] group-hover:text-white">
                    {volume.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#EDE6DC]/65">
                    {volume.subtitle}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[#EDE6DC]/10 pt-4 text-[11px] text-[#EDE6DC]/60">
                  <span>{volume.year}</span>
                  <span>{volume.sourcesCount} Sources →</span>
                </div>
              </button>
            ))}
          </div>
          <div
            className="mt-3 h-2 w-full rounded-full bg-gradient-to-r from-[#1B1715] via-[#2A221F] to-[#1B1715] shadow-lg"
            aria-hidden="true"
          />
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
