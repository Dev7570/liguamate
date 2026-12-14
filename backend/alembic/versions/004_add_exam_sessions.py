"""Add exam_sessions table, test_results.exam_session_id, and SRS columns on vocabulary_progress

Revision ID: 004_add_exam_sessions
Revises: 003_missing_cols_tables
Create Date: 2026-12-14
"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect as sa_inspect

revision = '004_add_exam_sessions'
down_revision = '003_missing_cols_tables'
branch_labels = None
depends_on = None


def _column_exists(table_name, column_name):
    bind = op.get_bind()
    inspector = sa_inspect(bind)
    columns = [c['name'] for c in inspector.get_columns(table_name)]
    return column_name in columns


def _table_exists(table_name):
    bind = op.get_bind()
    inspector = sa_inspect(bind)
    return table_name in inspector.get_table_names()


def upgrade() -> None:
    if not _table_exists('exam_sessions'):
        op.create_table(
            'exam_sessions',
            sa.Column('id', sa.String(36), primary_key=True),
            sa.Column('user_id', sa.String(36), sa.ForeignKey('users.id'), nullable=False),
            sa.Column('test_type', sa.String(20), nullable=False),
            sa.Column('status', sa.String(20), server_default='in_progress'),
            sa.Column('overall_band_score', sa.Float, nullable=True),
            sa.Column('cefr_level', sa.String(10), nullable=True),
            sa.Column('fluency_avg', sa.Float, nullable=True),
            sa.Column('lexical_avg', sa.Float, nullable=True),
            sa.Column('grammar_avg', sa.Float, nullable=True),
            sa.Column('pronunciation_avg', sa.Float, nullable=True),
            sa.Column('aggregated_feedback', sa.Text, nullable=True),
            sa.Column('study_plan', sa.Text, nullable=True),
            sa.Column('current_part_index', sa.Integer, server_default='0'),
            sa.Column('total_parts', sa.Integer, server_default='3'),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
            sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
        )

    if _table_exists('test_results') and not _column_exists('test_results', 'exam_session_id'):
        op.add_column(
            'test_results',
            sa.Column('exam_session_id', sa.String(36), nullable=True),
        )

    if _table_exists('vocabulary_progress'):
        if not _column_exists('vocabulary_progress', 'next_review_at'):
            op.add_column(
                'vocabulary_progress',
                sa.Column('next_review_at', sa.DateTime(timezone=True), nullable=True),
            )
        if not _column_exists('vocabulary_progress', 'interval'):
            op.add_column(
                'vocabulary_progress',
                sa.Column('interval', sa.Integer, server_default='1'),
            )
        if not _column_exists('vocabulary_progress', 'ease_factor'):
            op.add_column(
                'vocabulary_progress',
                sa.Column('ease_factor', sa.Float, server_default='2.5'),
            )


def downgrade() -> None:
    if _table_exists('test_results') and _column_exists('test_results', 'exam_session_id'):
        op.drop_column('test_results', 'exam_session_id')
    if _table_exists('exam_sessions'):
        op.drop_table('exam_sessions')
