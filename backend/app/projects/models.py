import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, Text, func, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.base import Base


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
        default="recommended",
        server_default="recommended",
    )
    rag_strategy: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default="hybrid",
        server_default="hybrid",
    )
    agent_type: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default="simple_rag",
        server_default="simple_rag",
    )
    embedding_model: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default="text-embedding-3-small",
        server_default="text-embedding-3-small",
    )
    extraction_strategy: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default="hi_res",
        server_default="hi_res",
    )
    chunk_strategy: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default="by_title",
        server_default="by_title",
    )
    max_characters: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=1500,
        server_default=text("1500"),
    )
    overlap: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=200,
        server_default=text("200"),
    )
    chunks_per_search: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=10,
        server_default=text("10"),
    )
    final_context_size: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=5,
        server_default=text("5"),
    )
    similarity_threshold: Mapped[float] = mapped_column(
        Float,
        nullable=False,
        default=0.3,
        server_default=text("0.3"),
    )
    num_queries: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=1,
        server_default=text("1"),
    )
    reranking_enabled: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        server_default=text("false"),
    )
    reranking_model: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default="cohere",
        server_default="cohere",
    )
    vector_weight: Mapped[float] = mapped_column(
        Float,
        nullable=False,
        default=0.7,
        server_default=text("0.7"),
    )
    keyword_weight: Mapped[float] = mapped_column(
        Float,
        nullable=False,
        default=0.3,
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
