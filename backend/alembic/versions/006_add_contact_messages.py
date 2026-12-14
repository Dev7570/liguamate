"""Add contact_messages table

Revision ID: 006_add_contact_messages
Revises: 005_add_oauth_fields
Create Date: 2026-12-14
"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect as sa_inspect

revision = '006_add_contact_messages'
down_revision = '005_add_oauth_fields'
branch_labels = None
depends_on = None


def _table_exists(table_name):
    bind = op.get_bind()
    inspector = sa_inspect(bind)
    return table_name in inspector.get_table_names()


def upgrade() -> None:
    if not _table_exists('contact_messages'):
        op.create_table(
            'contact_messages',
            sa.Column('id', sa.String(36), primary_key=True),
            sa.Column('name', sa.String(100), nullable=False),
            sa.Column('email', sa.String(255), nullable=False),
            sa.Column('topic', sa.String(80), nullable=False, server_default='General Inquiry'),
            sa.Column('message', sa.Text(), nullable=False),
            sa.Column('created_at', sa.DateTime(timezone=True), nullable=True),
        )


def downgrade() -> None:
    if _table_exists('contact_messages'):
        op.drop_table('contact_messages')
