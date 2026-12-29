import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import {
  NextResponse,
  type NextFetchEvent,
  type NextMiddleware,
  type NextRequest,
} from "next/server";

import { env } from "@/shared/config/env";

const isProtectedRoute = createRouteMatcher(["/projects(.*)"]);

let cachedClerkHandler: NextMiddleware | null = null;

function getClerkHandler() {
  if (!cachedClerkHandler) {
    cachedClerkHandler = clerkMiddleware(
      async (auth, req) => {
        if (isProtectedRoute(req)) {
          await auth.protect();
        }
      },
      { signInUrl: "/sign-in" },
    );
  }
  return cachedClerkHandler;
}

export default function middleware(req: NextRequest, event: NextFetchEvent) {
  if (!env.isClerkConfigured) {
    if (isProtectedRoute(req)) {
      return NextResponse.redirect(new URL("/sign-in", req.url));
    }
    return NextResponse.next();
  }
  return getClerkHandler()(req, event);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
