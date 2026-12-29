/**
 * Whether a Clerk publishable key is configured in the client environment.
 */
export const isClerkConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
);

interface ClerkConfigNoticeProps {
  message: string;
  children?: React.ReactNode;
}

/**
 * Shared fallback notice rendered when NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is unset.
 */
export function ClerkConfigNotice({
  message,
  children,
}: ClerkConfigNoticeProps) {
  return (
    <div className="space-y-4 rounded-xl border border-[var(--qd-ink)]/12 bg-[var(--qd-paper)]/80 p-5 text-sm text-[var(--qd-ink)]/80">
      <p className="leading-relaxed">{message}</p>
      <p className="text-xs text-[var(--qd-ink-muted)]">
        Set{" "}
        <code className="text-[var(--qd-ink)]">
          NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
        </code>{" "}
        in <code className="text-[var(--qd-ink)]">frontend/.env.local</code>.
      </p>
      {children}
    </div>
  );
}
