---
status: accepted
---

# Client-first FastAPI fetching with TanStack Query over Server Component data loading

QueryDesk is a private, authenticated app backed by a separate FastAPI service (with Pydantic validation and short polling for `Ingestion Job` status per ADR-0003). For stage 1, we keep data fetching client-first (`Component → Feature Hook → Feature api.ts → shared/api/client.ts`) using TanStack Query instead of splitting reads across Next.js Server Components and Client Components, and we rely on TypeScript types mirroring FastAPI's Pydantic schemas instead of adding Zod runtime parsing.

## Considered Options

- **Hybrid Server Components + Client TanStack Query**: Faster first paint without an initial loading state and real HTTP `404` on missing resources, but requires two backend base URLs in Docker (`localhost:8000` vs `http://backend:8000`), two Clerk token helpers (`auth().getToken()` vs `useAuth().getToken()`), and hydration wiring (`initialData` / `HydrationBoundary`). Deferred because QueryDesk has no SEO requirement and a single client-first mental model is simpler to build and debug right now.
- **Zod runtime response validation**: Catches backend/frontend drift at runtime, but duplicates Pydantic schemas while both services are owned in the same monorepo. Deferred until drift becomes a real pain point.

## Consequences

- Server Components are reserved for static shells, layouts, and `middleware.ts` route protection (`/projects(.*)` protected; `/`, `/sign-in(.*)`, `/sign-up(.*)` public).
- After Issue `#15`, new server-state hooks use TanStack Query (including `refetchInterval` polling for `Ingestion Job` status) instead of manual `useEffect` + `useState` fetches.
