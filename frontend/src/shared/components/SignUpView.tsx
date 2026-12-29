"use client";

import { SignUp } from "@clerk/nextjs";

import { env } from "@/shared/config/env";
import { AuthPageShell } from "./AuthPageShell";
import { ClerkConfigNotice } from "./ClerkConfigNotice";
import { clerkArchiveAppearance } from "./clerkAppearance";

/**
 * Dedicated Clerk sign-up view styled in the Nocturnal Editorial Archive theme.
 */
export function SignUpView() {
  return (
    <AuthPageShell
      eyebrow="New Reader · Create Account"
      title="Open your archive"
      subtitle="Create a QueryDesk account to organize PDFs, decks, and web sources into private Projects."
      footerPrompt="Already have an account?"
      footerLinkLabel="Sign in"
      footerLinkHref="/sign-in"
    >
      {env.isClerkConfigured ? (
        <SignUp
          path="/sign-up"
          routing="path"
          signInUrl="/sign-in"
          fallbackRedirectUrl="/"
          appearance={clerkArchiveAppearance}
        />
      ) : (
        <ClerkConfigNotice message="Account registration is handled by Clerk. Add your publishable key to render the live sign-up widget here." />
      )}
    </AuthPageShell>
  );
}
