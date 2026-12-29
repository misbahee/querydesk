import type { ComponentProps } from "react";
import type { SignIn } from "@clerk/nextjs";

type ClerkAppearance = NonNullable<ComponentProps<typeof SignIn>["appearance"]>;

/**
 * Shared Clerk appearance config matching the Nocturnal Editorial Archive theme.
 * Clerk's `variables` map keeps literal hex values because Clerk derives shades in JS;
 * Tailwind `elements` classes reference the app's `--qd-*` CSS custom properties.
 */
export const clerkArchiveAppearance: ClerkAppearance = {
  variables: {
    colorPrimary: "#D2372A",
    colorPrimaryForeground: "#EDE6DC",
    colorBackground: "#1B1715",
    colorForeground: "#EDE6DC",
    colorMutedForeground: "#9B9187",
    colorInput: "#141110",
    colorInputForeground: "#EDE6DC",
    colorBorder: "rgba(237, 230, 220, 0.24)",
    colorRing: "rgba(210, 55, 42, 0.35)",
    borderRadius: "0.75rem",
    fontFamily: "var(--font-inter-tight), system-ui, sans-serif",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full shadow-none border-0 bg-transparent",
    card: "w-full shadow-none border-0 bg-transparent p-0",
    header: "hidden",
    socialButtonsBlockButton:
      "h-10 rounded-full border border-[var(--qd-ink)]/30 bg-transparent text-[var(--qd-ink)] transition hover:border-[var(--qd-ink)]/60 hover:bg-[var(--qd-ink)]/8",
    socialButtonsBlockButtonText:
      "text-[11px] font-medium tracking-[0.16em] uppercase text-[var(--qd-ink)]",
    dividerLine: "bg-[var(--qd-ink)]/15",
    dividerText:
      "text-[10px] tracking-[0.18em] text-[var(--qd-ink-muted)] uppercase",
    formFieldLabel:
      "text-[11px] tracking-[0.16em] text-[var(--qd-ink-muted)] uppercase",
    formFieldInput:
      "h-11 rounded-xl border border-[var(--qd-ink)]/24 bg-[var(--qd-paper)]/80 px-3.5 text-sm text-[var(--qd-ink)] placeholder:text-[var(--qd-ink-muted)]/60 focus:border-[var(--qd-accent)] focus:ring-0",
    formButtonPrimary:
      "h-10 rounded-full bg-[var(--qd-accent)] text-[11px] font-medium tracking-[0.16em] text-[var(--qd-ink)] uppercase shadow-none transition hover:brightness-90",
    footer: "hidden",
    footerAction: "hidden",
    identityPreview:
      "rounded-xl border border-[var(--qd-ink)]/15 bg-[var(--qd-paper)]/70 text-[var(--qd-ink)]",
    identityPreviewText: "text-[var(--qd-ink)]",
    identityPreviewEditButton:
      "text-[var(--qd-accent)] hover:text-[var(--qd-ink)]",
    formFieldWarningText: "text-[var(--qd-ink)]/80",
    formFieldErrorText: "text-[#ff8f85]",
    alert:
      "rounded-xl border border-[var(--qd-accent)]/40 bg-[var(--qd-paper)] text-[var(--qd-ink)]",
    alertText: "text-[var(--qd-ink)]",
  },
};
