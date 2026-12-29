import Link from "next/link";
import type { ReactNode } from "react";

interface AuthPageShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  footerPrompt: string;
  footerLinkLabel: string;
  footerLinkHref: string;
  children: ReactNode;
}

/**
 * Editorial Archive layout shell shared by /sign-in and /sign-up.
 */
export function AuthPageShell({
  eyebrow,
  title,
  subtitle,
  footerPrompt,
  footerLinkLabel,
  footerLinkHref,
  children,
}: AuthPageShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--qd-paper)] text-[var(--qd-ink)]">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-7">
        <Link href="/" className="flex items-baseline gap-3">
          <span className="font-editorial text-2xl tracking-tight">
            QueryDesk
          </span>
          <span className="text-xs tracking-[0.2em] text-[var(--qd-ink-muted)] uppercase">
            Nocturnal Archive
          </span>
        </Link>
        <Link
          href="/"
          className="rounded-full border border-[var(--qd-ink)]/30 px-4 py-1.5 text-[11px] font-medium tracking-[0.14em] text-[var(--qd-ink)] uppercase transition hover:border-[var(--qd-ink)]/60 hover:bg-[var(--qd-ink)]/8"
        >
          ← Back to Shelf
        </Link>
      </header>

      <main className="mx-auto flex w-full flex-1 items-center justify-center px-6 pt-4 pb-20">
        <div className="w-full max-w-md">
          <section className="rounded-[18px] border border-[var(--qd-ink)]/20 bg-[var(--qd-sheet)] p-7 shadow-[0_32px_80px_rgba(0,0,0,0.65)] sm:p-8">
            <div className="mb-6">
              <p className="text-[11px] font-medium tracking-[0.2em] text-[var(--qd-accent)] uppercase">
                {eyebrow}
              </p>
              <h1 className="font-editorial mt-2 text-3xl leading-tight font-normal text-[var(--qd-ink)]">
                {title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[var(--qd-ink-muted)]">
                {subtitle}
              </p>
            </div>

            {children}

            <div className="mt-6 border-t border-[var(--qd-ink)]/12 pt-5 text-center text-xs text-[var(--qd-ink-muted)]">
              <span>{footerPrompt} </span>
              <Link
                href={footerLinkHref}
                className="font-medium text-[var(--qd-ink)] underline decoration-[var(--qd-accent)] underline-offset-4 transition hover:text-[var(--qd-accent)]"
              >
                {footerLinkLabel}
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
