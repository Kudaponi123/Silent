"""Add client_builds table for client APK configuration and pairing bootstrap.

Revision ID: 0002_client_builds
Revises: 0001_initial_schema
Create Date: 2026-12-14 01:00:00.000000
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "0002_client_builds"
down_revision: Union[str, Sequence[str], None] = "0001_initial_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "client_builds",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("client_name", sa.String(length=120), nullable=False),
        sa.Column("target_device_label", sa.String(length=120), nullable=False),
        sa.Column("backend_base_url", sa.String(length=512), nullable=False),
        sa.Column("audio_profile", sa.String(length=32), nullable=False),
        sa.Column("wifi_only_upload", sa.Boolean(), nullable=False),
        sa.Column("pairing_code_hash", sa.String(length=128), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_client_builds")),
    )
    op.create_index(op.f("ix_client_builds_status"), "client_builds", ["status"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_client_builds_status"), table_name="client_builds")
    op.drop_table("client_builds")
