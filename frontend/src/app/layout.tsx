import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Inter_Tight, Newsreader } from "next/font/google";
import type { ReactNode } from "react";

import { env } from "@/shared/config/env";
import { QueryProvider } from "@/shared/providers/QueryProvider";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
  display: "swap",
});

export const metadata: Metadata = {
  title: "QueryDesk — Nocturnal Editorial Archive",
  description:
    "Self-hostable document intelligence and retrieval-augmented chat platform.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const publishableKey = env.clerkPublishableKey;

  const content = (
    <html
      lang="en"
      className={`${newsreader.variable} ${interTight.variable}`}
    >
      <body className="min-h-screen bg-[var(--qd-paper)] text-[var(--qd-ink)] antialiased selection:bg-[var(--qd-accent)] selection:text-[var(--qd-ink)]">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );

  if (!publishableKey) {
    return content;
  }

  return <ClerkProvider publishableKey={publishableKey}>{content}</ClerkProvider>;
}
