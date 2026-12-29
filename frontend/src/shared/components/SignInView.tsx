"use client";

import { SignIn } from "@clerk/nextjs";

import { env } from "@/shared/config/env";
import { AuthPageShell } from "./AuthPageShell";
import { ClerkConfigNotice } from "./ClerkConfigNotice";
import { clerkArchiveAppearance } from "./clerkAppearance";

/**
 * Dedicated Clerk sign-in view styled in the Nocturnal Editorial Archive theme.
 */
export function SignInView() {
  return (
    <AuthPageShell
      eyebrow="Private Archive · Sign In"
      title="Return to your shelf"
      subtitle="Sign in to access your private Projects, inspect 6-stage ingestion pipelines, and query your archive."
      footerPrompt="New to QueryDesk?"
      footerLinkLabel="Create an account"
      footerLinkHref="/sign-up"
    >
      {env.isClerkConfigured ? (
        <SignIn
          path="/sign-in"
          routing="path"
          signUpUrl="/sign-up"
          fallbackRedirectUrl="/"
          appearance={clerkArchiveAppearance}
        />
      ) : (
        <ClerkConfigNotice message="Authentication is handled by Clerk. Add your publishable key to render the live sign-in widget here." />
      )}
    </AuthPageShell>
  );
}
