"""SQLAlchemy ORM model - Exam Sessions (Full Mock Exams with CEFR mapping)"""

import uuid
from datetime import datetime, timezone
from sqlalchemy import String, Text, Float, Integer, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class ExamSession(Base):
    __tablename__ = "exam_sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    test_type: Mapped[str] = mapped_column(String(20), nullable=False)       # 'ielts' | 'toefl'
    status: Mapped[str] = mapped_column(String(20), default="in_progress")   # 'in_progress' | 'completed'

    # Aggregated scores (computed after all parts are submitted)
    overall_band_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    cefr_level: Mapped[str | None] = mapped_column(String(10), nullable=True)  # 'A1','A2','B1','B2','C1','C2'
    fluency_avg: Mapped[float | None] = mapped_column(Float, nullable=True)
    lexical_avg: Mapped[float | None] = mapped_column(Float, nullable=True)
    grammar_avg: Mapped[float | None] = mapped_column(Float, nullable=True)
    pronunciation_avg: Mapped[float | None] = mapped_column(Float, nullable=True)

    # AI-generated feedback
    aggregated_feedback: Mapped[str | None] = mapped_column(Text, nullable=True)
    study_plan: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Current progress tracking
    current_part_index: Mapped[int] = mapped_column(Integer, default=0)
    total_parts: Mapped[int] = mapped_column(Integer, default=3)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    # Relationships
    test_results = relationship("TestResult", back_populates="exam_session", lazy="selectin")
