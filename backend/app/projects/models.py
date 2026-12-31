import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, Text, func, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.base import Base
from app.projects.presets import RECOMMENDED_PRESET


class Project(Base):
    """Private QueryDesk Project owned by a single User."""

    __tablename__ = "projects"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    owner_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(Text, nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    settings: Mapped["ProjectSettings"] = relationship(
        back_populates="project",
        cascade="all, delete-orphan",
        passive_deletes=True,
        uselist=False,
    )


class ProjectSettings(Base):
    """1:1 Project-level Preset and ingestion/retrieval configuration."""

    __tablename__ = "project_settings"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    project_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("projects.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )
    preset: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default=RECOMMENDED_PRESET.preset,
        server_default="recommended",
    )
    rag_strategy: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default=RECOMMENDED_PRESET.rag_strategy,
        server_default="hybrid",
    )
    agent_type: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default=RECOMMENDED_PRESET.agent_type,
        server_default="simple_rag",
    )
    embedding_model: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default=RECOMMENDED_PRESET.embedding_model,
        server_default="text-embedding-3-small",
    )
    extraction_strategy: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default=RECOMMENDED_PRESET.extraction_strategy,
        server_default="hi_res",
    )
    chunk_strategy: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default=RECOMMENDED_PRESET.chunk_strategy,
        server_default="by_title",
    )
    max_characters: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=RECOMMENDED_PRESET.max_characters,
        server_default=text("1500"),
    )
    overlap: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=RECOMMENDED_PRESET.overlap,
        server_default=text("200"),
    )
    chunks_per_search: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=RECOMMENDED_PRESET.chunks_per_search,
        server_default=text("10"),
    )
    final_context_size: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=RECOMMENDED_PRESET.final_context_size,
        server_default=text("5"),
    )
    similarity_threshold: Mapped[float] = mapped_column(
        Float,
        nullable=False,
        default=RECOMMENDED_PRESET.similarity_threshold,
        server_default=text("0.3"),
    )
    num_queries: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=RECOMMENDED_PRESET.num_queries,
        server_default=text("1"),
    )
    reranking_enabled: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=RECOMMENDED_PRESET.reranking_enabled,
        server_default=text("false"),
    )
    reranking_model: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default=RECOMMENDED_PRESET.reranking_model,
        server_default="cohere",
    )
    vector_weight: Mapped[float] = mapped_column(
        Float,
        nullable=False,
        default=RECOMMENDED_PRESET.vector_weight,
        server_default=text("0.7"),
    )
    keyword_weight: Mapped[float] = mapped_column(
        Float,
        nullable=False,
        default=RECOMMENDED_PRESET.keyword_weight,
        server_default=text("0.3"),
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    project: Mapped[Project] = relationship(back_populates="settings")
