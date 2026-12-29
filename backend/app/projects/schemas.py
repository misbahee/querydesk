import uuid
from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

PresetName = Literal["fast", "recommended", "high_accuracy", "custom"]
RagStrategy = Literal["vector", "keyword", "hybrid"]
AgentType = Literal["simple_rag", "agentic_rag"]
ExtractionStrategy = Literal["fast", "hi_res", "ocr_only"]
ChunkStrategy = Literal["basic", "by_title"]
RerankingModel = Literal["cohere", "bge"]


class ProjectCreateRequest(BaseModel):
    """Request payload for creating a new Project."""

    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
    description: str | None = Field(default=None, max_length=2000)


class ProjectSettingsResponse(BaseModel):
    """Serialized 1:1 ProjectSettings configuration."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    project_id: uuid.UUID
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
    created_at: datetime
    updated_at: datetime


class ProjectResponse(BaseModel):
    """Serialized representation of a Project with its 1:1 settings."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    owner_id: uuid.UUID
    name: str
    description: str | None
    created_at: datetime
    updated_at: datetime
    settings: ProjectSettingsResponse
