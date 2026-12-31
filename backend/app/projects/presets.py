from pydantic import BaseModel, ConfigDict

from app.projects.schemas import (
    AgentType,
    ChunkStrategy,
    ExtractionStrategy,
    PresetName,
    RagStrategy,
    RerankingModel,
)


class PresetDefaults(BaseModel):
    """Explicit configuration values for a Project Preset."""

    model_config = ConfigDict(frozen=True)

    preset: PresetName
    rag_strategy: RagStrategy
    agent_type: AgentType
    embedding_model: str
    extraction_strategy: ExtractionStrategy
    chunk_strategy: ChunkStrategy
    max_characters: int
    overlap: int
    chunks_per_search: int
    final_context_size: int
    similarity_threshold: float
    num_queries: int
    reranking_enabled: bool
    reranking_model: RerankingModel
    vector_weight: float
    keyword_weight: float


RECOMMENDED_PRESET = PresetDefaults(
    preset="recommended",
    rag_strategy="hybrid",
    agent_type="simple_rag",
    embedding_model="text-embedding-3-small",
    extraction_strategy="hi_res",
    chunk_strategy="by_title",
    max_characters=1500,
    overlap=200,
    chunks_per_search=10,
    final_context_size=5,
    similarity_threshold=0.3,
    num_queries=1,
    reranking_enabled=False,
    reranking_model="cohere",
    vector_weight=0.7,
    keyword_weight=0.3,
)
