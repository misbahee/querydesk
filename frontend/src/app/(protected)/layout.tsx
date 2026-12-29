import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { env } from "@/shared/config/env";

/**
 * Server-side auth gate for all routes inside the (protected) route group.
 */
export default async function ProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (!env.isClerkConfigured) {
    redirect("/sign-in");
  }

  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  return children;
}
