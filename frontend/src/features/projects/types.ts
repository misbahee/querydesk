export type PresetName = "fast" | "recommended" | "high_accuracy" | "custom";
export type RagStrategy = "vector" | "keyword" | "hybrid";
export type AgentType = "simple_rag" | "agentic_rag";
export type ExtractionStrategy = "fast" | "hi_res" | "ocr_only";
export type ChunkStrategy = "basic" | "by_title";
export type RerankingModel = "cohere" | "bge";

export interface ProjectSettings {
  id: string;
  project_id: string;
  preset: PresetName;
  rag_strategy: RagStrategy;
  agent_type: AgentType;
  embedding_model: string;
  extraction_strategy: ExtractionStrategy;
  chunk_strategy: ChunkStrategy;
  max_characters: number;
  overlap: number;
  chunks_per_search: number;
  final_context_size: number;
  similarity_threshold: number;
  num_queries: number;
  reranking_enabled: boolean;
  reranking_model: RerankingModel;
  vector_weight: number;
  keyword_weight: number;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  settings: ProjectSettings;
}

export interface ProjectCreateInput {
  name: string;
  description?: string | null;
}
