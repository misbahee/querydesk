import type { ReactNode } from "react";

interface FullScreenStateProps {
  label?: string;
  title?: string;
  description?: string;
  children?: ReactNode;
}

/**
 * Centered full-screen state container for loading, auth-gating, and error views.
 */
export function FullScreenState({
  label,
  title,
  description,
  children,
}: FullScreenStateProps) {
  const hasHeader = Boolean(label || title || description);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--qd-paper)] px-6 text-center text-[var(--qd-ink)]">
      {label ? (
        <p className="text-xs tracking-[0.2em] text-[var(--qd-accent)] uppercase">
          {label}
        </p>
      ) : null}
      {title ? (
        <h1
          className={`font-editorial text-3xl font-normal ${label ? "mt-2" : ""}`}
        >
          {title}
        </h1>
      ) : null}
      {description ? (
        <p
          className={`text-sm text-[var(--qd-ink-muted)] ${title || label ? "mt-2" : ""}`}
        >
          {description}
        </p>
      ) : null}
      {children ? (
        <div className={`w-full max-w-md ${hasHeader ? "mt-6" : ""}`}>
          {children}
        </div>
      ) : null}
    </main>
  );
}
