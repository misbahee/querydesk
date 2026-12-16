export interface DemoVolume {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  year: string;
  spineColor: string;
  sourcesCount: number;
  preset: "Fast" | "Recommended" | "High Accuracy";
}

export const DEMO_VOLUMES: DemoVolume[] = [
  {
    id: "demo-ostrow-letters",
    index: "VOL. I",
    title: "Maren Ostrow — Letters & Marginalia",
    subtitle: "Archival correspondence, scanned manuscripts, and footnotes",
    year: "1952–1964",
    spineColor: "#261F1D",
    sourcesCount: 14,
    preset: "High Accuracy",
  },
  {
    id: "demo-rag-fieldguide",
    index: "VOL. II",
    title: "Hybrid Retrieval & Reranking Notes",
    subtitle: "Dense + BM25 fusion benchmarks and chunking studies",
    year: "ACTIVE DEMO · 2026",
    spineColor: "#2E1A18",
    sourcesCount: 9,
    preset: "Recommended",
  },
  {
    id: "demo-ostrow-novels",
    index: "VOL. III",
    title: "The Northern Editions (1968–1988)",
    subtitle: "Typeset proofs, errata tables, and plate illustrations",
    year: "1968–1988",
    spineColor: "#1F2224",
    sourcesCount: 22,
    preset: "High Accuracy",
  },
  {
    id: "demo-web-briefs",
    index: "VOL. IV",
    title: "Scraped Technical Specifications",
    subtitle: "Website URL sources and multimodal architecture diagrams",
    year: "2025–2026",
    spineColor: "#24211C",
    sourcesCount: 7,
    preset: "Fast",
  },
];
