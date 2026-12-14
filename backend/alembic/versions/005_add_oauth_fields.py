"""Add auth_provider and google_id columns to users

Revision ID: 005_add_oauth_fields
Revises: 004_add_exam_sessions
Create Date: 2026-12-14
"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect as sa_inspect

revision = '005_add_oauth_fields'
down_revision = '004_add_exam_sessions'
branch_labels = None
depends_on = None


def _column_exists(table_name, column_name):
    bind = op.get_bind()
    inspector = sa_inspect(bind)
    columns = [c['name'] for c in inspector.get_columns(table_name)]
    return column_name in columns


def upgrade() -> None:
    if not _column_exists('users', 'auth_provider'):
        op.add_column(
            'users',
            sa.Column('auth_provider', sa.String(20), nullable=False, server_default='local'),
        )
    if not _column_exists('users', 'google_id'):
        op.add_column(
            'users',
            sa.Column('google_id', sa.String(255), nullable=True),
        )


def downgrade() -> None:
    if _column_exists('users', 'google_id'):
        op.drop_column('users', 'google_id')
    if _column_exists('users', 'auth_provider'):
        op.drop_column('users', 'auth_provider')
