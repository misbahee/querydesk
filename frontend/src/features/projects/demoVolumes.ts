export type ShelfFilter = "all" | "recent" | "agentic" | "simple";

export const ARTWORK_SHEETS = {
  covers: { url: "/images/covers.webp", w: 1744, h: 2336 },
  spines: { url: "/images/spines.webp", w: 2688, h: 1152 },
  fix: { url: "/images/fix.webp", w: 1520, h: 2688 },
} as const;

type SheetKey = keyof typeof ARTWORK_SHEETS;
type CropRect = readonly [SheetKey, number, number, number, number];

export const ARTWORK_IDS = [
  "key",
  "bells",
  "platform",
  "stair",
  "phone",
  "train",
  "lamp",
  "coat",
  "ferry",
  "alibi",
  "witness",
  "bakery",
] as const;

export type ArtworkId = (typeof ARTWORK_IDS)[number];

export const ARTWORK_CROP: Record<
  `spine-${ArtworkId}` | `cover-${ArtworkId}`,
  CropRect
> = {
  "spine-key": ["spines", 52, 56, 184, 1008],
  "cover-key": ["covers", 40, 64, 368, 668],
  "spine-bells": ["spines", 260, 56, 188, 1008],
  "cover-bells": ["covers", 460, 60, 388, 672],
  "spine-platform": ["spines", 468, 56, 184, 1008],
  "cover-platform": ["covers", 900, 60, 380, 672],
  "spine-stair": ["fix", 296, 40, 340, 2548],
  "cover-stair": ["covers", 1336, 60, 376, 672],
  "spine-phone": ["spines", 884, 56, 184, 1008],
  "cover-phone": ["covers", 40, 812, 372, 672],
  "spine-train": ["spines", 1096, 56, 184, 1008],
  "cover-train": ["covers", 464, 812, 384, 676],
  "spine-lamp": ["spines", 1316, 56, 188, 1008],
  "cover-lamp": ["covers", 900, 812, 380, 676],
  "spine-coat": ["spines", 1532, 56, 192, 1008],
  "cover-coat": ["covers", 1336, 812, 376, 676],
  "spine-ferry": ["spines", 1756, 56, 196, 1008],
  "cover-ferry": ["covers", 40, 1568, 372, 676],
  "spine-alibi": ["spines", 1980, 56, 200, 1008],
  "cover-alibi": ["covers", 464, 1572, 384, 672],
  "spine-witness": ["spines", 2212, 56, 200, 1008],
  "cover-witness": ["covers", 900, 1572, 380, 672],
  "spine-bakery": ["fix", 884, 40, 340, 2548],
  "cover-bakery": ["covers", 1336, 1572, 376, 672],
};

/**
 * Compute CSS background properties that crop one spine or cover from its sprite sheet.
 */
export function getArtworkCropStyle(
  key: `spine-${ArtworkId}` | `cover-${ArtworkId}`,
) {
  const [sheetKey, x, y, cw, ch] = ARTWORK_CROP[key];
  const sheet = ARTWORK_SHEETS[sheetKey];
  return {
    backgroundImage: `url("${sheet.url}")`,
    backgroundSize: `${(sheet.w / cw) * 100}% ${(sheet.h / ch) * 100}%`,
    backgroundPosition: `${(x / (sheet.w - cw)) * 100}% ${(y / (sheet.h - ch)) * 100}%`,
  };
}

export interface DemoVolume {
  id: ArtworkId;
  title: string;
  subtitle: string;
  preset: string;
  year: string;
  category: Exclude<ShelfFilter, "all">;
  meta: string;
  description: string;
}

export const DEMO_VOLUMES: DemoVolume[] = [
  {
    id: "key",
    title: "Supabase Docs Assistant",
    subtitle: "AGENTIC RAG · 12 SOURCES",
    preset: "RECOMMENDED",
    year: "UPDATED 2H AGO",
    category: "recent",
    meta: "AGENTIC RAG / 12 SOURCES / 482 CHUNKS",
    description:
      "Full-stack Postgres, Row-Level Security, Edge Functions, and Auth documentation indexed with by-title chunking and web fallback.",
  },
  {
    id: "bells",
    title: "Q4 Financial Reports",
    subtitle: "HIGH ACCURACY · 8 SOURCES",
    preset: "COHERE RERANK",
    year: "UPDATED 5H AGO",
    category: "recent",
    meta: "AGENTIC RAG / 8 SOURCES / 319 CHUNKS",
    description:
      "Quarterly earnings decks, balance sheet PDFs, and vision-summarized financial tables indexed for high-precision retrieval.",
  },
  {
    id: "platform",
    title: "Internal Engineering Wiki",
    subtitle: "SIMPLE RAG · 19 SOURCES",
    preset: "RECOMMENDED",
    year: "UPDATED 1D AGO",
    category: "simple",
    meta: "SIMPLE RAG / 19 SOURCES / 640 CHUNKS",
    description:
      "Architecture decision records, deployment runbooks, and onboarding guides restricted strictly to internal project sources.",
  },
  {
    id: "stair",
    title: "Stripe API Reference",
    subtitle: "AGENTIC RAG · 6 SOURCES",
    preset: "HIGH ACCURACY",
    year: "UPDATED 2D AGO",
    category: "agentic",
    meta: "AGENTIC RAG / 6 SOURCES / 274 CHUNKS",
    description:
      "Webhooks, PaymentIntents, and Checkout integration guides paired with live web search for the latest SDK changelog.",
  },
  {
    id: "phone",
    title: "Auth & RLS Playbook",
    subtitle: "SIMPLE RAG · 4 SOURCES",
    preset: "FAST PRESET",
    year: "UPDATED 3D AGO",
    category: "simple",
    meta: "SIMPLE RAG / 4 SOURCES / 118 CHUNKS",
    description:
      "JWT verification patterns, Clerk session handling, and multi-tenant Postgres policy examples.",
  },
  {
    id: "train",
    title: "Celery Pipeline Spec",
    subtitle: "AGENTIC RAG · 7 SOURCES",
    preset: "RECOMMENDED",
    year: "UPDATED 4D AGO",
    category: "agentic",
    meta: "AGENTIC RAG / 7 SOURCES / 205 CHUNKS",
    description:
      "Six-stage Unstructured ingestion chain, Redis broker config, and transient retry policies for document processing.",
  },
  {
    id: "lamp",
    title: "QueryDesk Architecture",
    subtitle: "AGENTIC RAG · 10 SOURCES",
    preset: "RECOMMENDED",
    year: "ACTIVE DEMO · 2026",
    category: "recent",
    meta: "AGENTIC RAG / 10 SOURCES / 390 CHUNKS",
    description:
      "Core system design covering Next.js App Router, FastAPI SSE streams, pgvector HNSW indexing, and Cohere reranking.",
  },
  {
    id: "coat",
    title: "pgvector Tuning Notes",
    subtitle: "SIMPLE RAG · 5 SOURCES",
    preset: "HIGH ACCURACY",
    year: "UPDATED 6D AGO",
    category: "simple",
    meta: "SIMPLE RAG / 5 SOURCES / 162 CHUNKS",
    description:
      "Hybrid vector + tsvector Reciprocal Rank Fusion benchmarks, HNSW ef_search tuning, and cosine similarity thresholds.",
  },
  {
    id: "ferry",
    title: "Next.js App Router Guide",
    subtitle: "AGENTIC RAG · 14 SOURCES",
    preset: "RECOMMENDED",
    year: "UPDATED 1W AGO",
    category: "agentic",
    meta: "AGENTIC RAG / 14 SOURCES / 510 CHUNKS",
    description:
      "Server Components, client-first TanStack Query boundaries, and route handler patterns for AI chat interfaces.",
  },
  {
    id: "alibi",
    title: "Tavily Search Eval",
    subtitle: "AGENTIC RAG · 9 SOURCES",
    preset: "CUSTOM PRESET",
    year: "UPDATED 1W AGO",
    category: "agentic",
    meta: "AGENTIC RAG / 9 SOURCES / 298 CHUNKS",
    description:
      "Evaluation traces comparing docs-only answers against Tavily-augmented responses on time-sensitive queries.",
  },
  {
    id: "witness",
    title: "Product Legal Archive",
    subtitle: "SIMPLE RAG · 11 SOURCES",
    preset: "HIGH ACCURACY",
    year: "UPDATED 2W AGO",
    category: "simple",
    meta: "SIMPLE RAG / 11 SOURCES / 445 CHUNKS",
    description:
      "Privacy policies, DPA templates, and compliance checklists kept strictly offline with zero external web calls.",
  },
  {
    id: "bakery",
    title: "Design System Tokens",
    subtitle: "SIMPLE RAG · 3 SOURCES",
    preset: "FAST PRESET",
    year: "UPDATED 3W AGO",
    category: "simple",
    meta: "SIMPLE RAG / 3 SOURCES / 84 CHUNKS",
    description:
      "Nocturnal editorial palette tokens, Newsreader typography scales, and component specifications.",
  },
];
