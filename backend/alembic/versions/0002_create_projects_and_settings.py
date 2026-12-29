"""create projects and project_settings tables

Revision ID: 0002_create_projects
Revises: 0001_create_users
Create Date: 2026-12-22 17:00:00.000000
"""

from collections.abc import Sequence

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

revision: str = "0002_create_projects"
down_revision: str | Sequence[str] | None = "0001_create_users"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Create projects and project_settings tables with cascade deletes."""
    op.create_table(
        "projects",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("owner_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("name", sa.Text(), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(["owner_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_projects_owner_id", "projects", ["owner_id"], unique=False)

    op.create_table(
        "project_settings",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column(
            "preset",
            sa.Text(),
            server_default="recommended",
            nullable=False,
        ),
        sa.Column(
            "rag_strategy",
            sa.Text(),
            server_default="hybrid",
            nullable=False,
        ),
        sa.Column(
            "agent_type",
            sa.Text(),
            server_default="simple_rag",
            nullable=False,
        ),
        sa.Column(
            "embedding_model",
            sa.Text(),
            server_default="text-embedding-3-small",
            nullable=False,
        ),
        sa.Column(
            "extraction_strategy",
            sa.Text(),
            server_default="hi_res",
            nullable=False,
        ),
        sa.Column(
            "chunk_strategy",
            sa.Text(),
            server_default="by_title",
            nullable=False,
        ),
        sa.Column(
            "max_characters",
            sa.Integer(),
            server_default=sa.text("1500"),
            nullable=False,
        ),
        sa.Column(
            "overlap",
            sa.Integer(),
            server_default=sa.text("200"),
            nullable=False,
        ),
        sa.Column(
            "chunks_per_search",
            sa.Integer(),
            server_default=sa.text("10"),
            nullable=False,
        ),
        sa.Column(
            "final_context_size",
            sa.Integer(),
            server_default=sa.text("5"),
            nullable=False,
        ),
        sa.Column(
            "similarity_threshold",
            sa.Float(),
            server_default=sa.text("0.3"),
            nullable=False,
        ),
        sa.Column(
            "num_queries",
            sa.Integer(),
            server_default=sa.text("1"),
            nullable=False,
        ),
        sa.Column(
            "reranking_enabled",
            sa.Boolean(),
            server_default=sa.text("false"),
            nullable=False,
        ),
        sa.Column(
            "reranking_model",
            sa.Text(),
            server_default="cohere",
            nullable=False,
        ),
        sa.Column(
            "vector_weight",
            sa.Float(),
            server_default=sa.text("0.7"),
            nullable=False,
        ),
        sa.Column(
            "keyword_weight",
            sa.Float(),
            server_default=sa.text("0.3"),
            nullable=False,
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("project_id"),
    )


def downgrade() -> None:
    """Drop project_settings and projects tables."""
    op.drop_table("project_settings")
    op.drop_index("ix_projects_owner_id", table_name="projects")
    op.drop_table("projects")
