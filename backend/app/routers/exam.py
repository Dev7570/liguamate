"""Exam Router — Full Mock Speaking Exam with CEFR Diagnostic Scorecard"""

import ast
import json
import random
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User
from app.models.test_result import TestResult
from app.models.exam_session import ExamSession
from app.utils.auth import get_current_user
from app.services.ai_service import transcribe_audio
from app.services.test_service import (
    evaluate_speaking_test,
    get_prompts_for_test,
    map_to_cefr,
    generate_exam_scorecard,
    EXAM_PARTS_CONFIG,
)

router = APIRouter(prefix="/exam", tags=["Mock Exam"])

# ─── Part configs with timing ────────────────────────────────────────────────
PART_TIMING = {
    "ielts": {
        "part1": {"prep": 0, "speak": 90, "label": "Part 1 — Personal Introduction"},
        "part2": {"prep": 60, "speak": 120, "label": "Part 2 — Individual Long Turn"},
        "part3": {"prep": 0, "speak": 90, "label": "Part 3 — Two-way Discussion"},
    },
    "toefl": {
        "task1": {"prep": 15, "speak": 45, "label": "Task 1 — Independent Task"},
        "task2": {"prep": 15, "speak": 60, "label": "Task 2 — Integrated Task"},
    },
}


@router.post("/start")
async def start_exam(
    test_type: str = "ielts",
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Start a new full mock exam session. Returns session ID and first prompt."""
    test_type = test_type.lower()
    if test_type not in EXAM_PARTS_CONFIG:
        raise HTTPException(status_code=400, detail="Invalid test type. Use 'ielts' or 'toefl'.")

    parts = EXAM_PARTS_CONFIG[test_type]

    session = ExamSession(
        user_id=current_user.id,
        test_type=test_type,
        status="in_progress",
        current_part_index=0,
        total_parts=len(parts),
    )
    db.add(session)
    await db.commit()
    await db.refresh(session)

    # Get prompt for the first part
    first_part = parts[0]
    prompts = get_prompts_for_test(test_type, first_part)
    chosen_prompt = prompts[0] if prompts else ""

    return {
        "session_id": session.id,
        "test_type": test_type,
        "total_parts": len(parts),
        "current_part_index": 0,
        "current_part": first_part,
        "part_label": PART_TIMING[test_type][first_part]["label"],
        "timing": PART_TIMING[test_type][first_part],
        "prompt": chosen_prompt,
        "all_prompts": prompts,
        "parts_overview": [
            {"id": p, **PART_TIMING[test_type][p]}
            for p in parts
        ],
    }


@router.post("/{session_id}/submit-part")
async def submit_exam_part(
    session_id: str,
    audio: UploadFile = File(...),
    part: str = Form(...),
    prompt_used: str = Form(default=""),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Submit audio for a specific part of the exam. Transcribes, evaluates, and returns scores + next part info."""
    # Validate session
    result = await db.execute(
        select(ExamSession).where(
            ExamSession.id == session_id,
            ExamSession.user_id == current_user.id,
        )
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Exam session not found.")
    if session.status == "completed":
        raise HTTPException(status_code=400, detail="This exam is already completed.")

    # Read and validate audio
    file_bytes = await audio.read()
    if len(file_bytes) < 500:
        raise HTTPException(status_code=400, detail="Recording too short. Please try again.")

    # Step 1: Transcribe
    try:
        transcript = await transcribe_audio(file_bytes, audio.filename or "exam.webm")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transcription error: {str(e)}")

    if not transcript or len(transcript.strip()) < 10:
        raise HTTPException(status_code=400, detail="Couldn't detect enough speech. Please speak clearly and try again.")

    # Step 2: Evaluate
    scores = await evaluate_speaking_test(session.test_type, part, transcript, prompt_used)

    # Step 3: Save result linked to this exam session
    test_result = TestResult(
        user_id=current_user.id,
        test_type=session.test_type,
        part=part.lower(),
        band_score=float(scores.get("band_score", 0)),
        fluency=float(scores.get("fluency", 0)),
        lexical=float(scores.get("lexical", 0)),
        grammar=float(scores.get("grammar", 0)),
        pronunciation=float(scores.get("pronunciation", 0)),
        transcript=transcript,
        feedback=scores.get("overall_feedback", ""),
        prompt_used=prompt_used,
        exam_session_id=session_id,
    )
    db.add(test_result)

    # Update session progress
    parts = EXAM_PARTS_CONFIG[session.test_type]
    current_idx = parts.index(part.lower()) if part.lower() in parts else session.current_part_index
    next_idx = current_idx + 1
    session.current_part_index = next_idx

    await db.commit()

    # Build response
    response = {
        "part": part,
        "band_score": scores.get("band_score"),
        "fluency": scores.get("fluency"),
        "lexical": scores.get("lexical"),
        "grammar": scores.get("grammar"),
        "pronunciation": scores.get("pronunciation"),
        "strengths": scores.get("strengths", ""),
        "improvements": scores.get("improvements", ""),
        "overall_feedback": scores.get("overall_feedback", ""),
        "transcript": transcript,
        "is_last_part": next_idx >= len(parts),
        "current_part_index": next_idx,
        "total_parts": len(parts),
    }

    # If there's a next part, include its info
    if next_idx < len(parts):
        next_part = parts[next_idx]
        next_prompts = get_prompts_for_test(session.test_type, next_part)
        response["next_part"] = next_part
        response["next_part_label"] = PART_TIMING[session.test_type][next_part]["label"]
        response["next_timing"] = PART_TIMING[session.test_type][next_part]
        response["next_prompt"] = next_prompts[0] if next_prompts else ""
        response["next_all_prompts"] = next_prompts

    return response


@router.post("/{session_id}/complete")
async def complete_exam(
    session_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Finalize the exam: compute averages, CEFR level, generate scorecard."""
    # Validate session
    result = await db.execute(
        select(ExamSession).where(
            ExamSession.id == session_id,
            ExamSession.user_id == current_user.id,
        )
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Exam session not found.")
    if session.status == "completed":
        raise HTTPException(status_code=400, detail="This exam is already completed.")

    # Fetch all test results for this session
    results_q = await db.execute(
        select(TestResult)
        .where(TestResult.exam_session_id == session_id)
        .order_by(TestResult.created_at.asc())
    )
    test_results = results_q.scalars().all()

    if not test_results:
        raise HTTPException(status_code=400, detail="No test parts submitted yet.")

    # Compute averages
    n = len(test_results)
    band_avg = round(sum(t.band_score for t in test_results) / n, 1)
    fluency_avg = round(sum(t.fluency for t in test_results) / n, 1)
    lexical_avg = round(sum(t.lexical for t in test_results) / n, 1)
    grammar_avg = round(sum(t.grammar for t in test_results) / n, 1)
    pronunciation_avg = round(sum(t.pronunciation for t in test_results) / n, 1)

    # CEFR mapping
    cefr_info = map_to_cefr(session.test_type, band_avg)

    # Build part scores for scorecard generation
    part_scores = [{
        "part": t.part,
        "band_score": t.band_score,
        "fluency": t.fluency,
        "lexical": t.lexical,
        "grammar": t.grammar,
        "pronunciation": t.pronunciation,
        "strengths": "",
        "improvements": "",
    } for t in test_results]

    # Generate AI scorecard
    scorecard = await generate_exam_scorecard(
        session.test_type, part_scores, band_avg, cefr_info
    )

    # Update session
    session.status = "completed"
    session.overall_band_score = band_avg
    session.cefr_level = cefr_info["level"]
    session.fluency_avg = fluency_avg
    session.lexical_avg = lexical_avg
    session.grammar_avg = grammar_avg
    session.pronunciation_avg = pronunciation_avg
    session.aggregated_feedback = scorecard.get("aggregated_feedback", "")
    session.study_plan = json.dumps(scorecard.get("study_plan", []))
    session.completed_at = datetime.now(timezone.utc)

    # Award XP (bonus for full exam completion)
    is_ielts = session.test_type == "ielts"
    xp_scale = 9.0 if is_ielts else 30.0
    xp_earned = int((band_avg / xp_scale) * 100) + 25  # Bonus 25 XP for full exam
    current_user.xp = (current_user.xp or 0) + xp_earned

    await db.commit()

    return {
        "session_id": session.id,
        "test_type": session.test_type,
        "status": "completed",
        "overall_band_score": band_avg,
        "cefr": cefr_info,
        "fluency_avg": fluency_avg,
        "lexical_avg": lexical_avg,
        "grammar_avg": grammar_avg,
        "pronunciation_avg": pronunciation_avg,
        "part_results": [{
            "part": t.part,
            "band_score": t.band_score,
            "fluency": t.fluency,
            "lexical": t.lexical,
            "grammar": t.grammar,
            "pronunciation": t.pronunciation,
            "transcript": t.transcript,
            "feedback": t.feedback,
            "prompt_used": t.prompt_used,
        } for t in test_results],
        "aggregated_feedback": scorecard.get("aggregated_feedback", ""),
        "top_strengths": scorecard.get("top_strengths", []),
        "top_weaknesses": scorecard.get("top_weaknesses", []),
        "study_plan": scorecard.get("study_plan", []),
        "next_target_band": scorecard.get("next_target_band"),
        "next_target_cefr": scorecard.get("next_target_cefr"),
        "xp_earned": xp_earned,
        "completed_at": str(session.completed_at),
    }


@router.get("/{session_id}")
async def get_exam_scorecard(
    session_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get the full scorecard for a completed exam session."""
    result = await db.execute(
        select(ExamSession).where(
            ExamSession.id == session_id,
            ExamSession.user_id == current_user.id,
        )
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Exam session not found.")

    # Fetch part results
    results_q = await db.execute(
        select(TestResult)
        .where(TestResult.exam_session_id == session_id)
        .order_by(TestResult.created_at.asc())
    )
    test_results = results_q.scalars().all()

    cefr_info = map_to_cefr(session.test_type, session.overall_band_score or 0)

    study_plan = []
    if session.study_plan:
        try:
            study_plan = json.loads(session.study_plan)
        except Exception:
            try:
                study_plan = ast.literal_eval(session.study_plan)
            except Exception:
                study_plan = []

    return {
        "session_id": session.id,
        "test_type": session.test_type,
        "status": session.status,
        "overall_band_score": session.overall_band_score,
        "cefr": cefr_info,
        "fluency_avg": session.fluency_avg,
        "lexical_avg": session.lexical_avg,
        "grammar_avg": session.grammar_avg,
        "pronunciation_avg": session.pronunciation_avg,
        "aggregated_feedback": session.aggregated_feedback,
        "study_plan": study_plan,
        "part_results": [{
            "part": t.part,
            "band_score": t.band_score,
            "fluency": t.fluency,
            "lexical": t.lexical,
            "grammar": t.grammar,
            "pronunciation": t.pronunciation,
            "transcript": t.transcript,
            "feedback": t.feedback,
            "prompt_used": t.prompt_used,
        } for t in test_results],
        "created_at": str(session.created_at),
        "completed_at": str(session.completed_at) if session.completed_at else None,
    }


@router.get("/history/list")
async def get_exam_history(
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get user's past exam sessions with scores and CEFR levels."""
    result = await db.execute(
        select(ExamSession)
        .where(ExamSession.user_id == current_user.id)
        .order_by(ExamSession.created_at.desc())
        .limit(limit)
    )
    sessions = result.scalars().all()

    return [{
        "id": s.id,
        "test_type": s.test_type,
        "status": s.status,
        "overall_band_score": s.overall_band_score,
        "cefr_level": s.cefr_level,
        "fluency_avg": s.fluency_avg,
        "lexical_avg": s.lexical_avg,
        "grammar_avg": s.grammar_avg,
        "pronunciation_avg": s.pronunciation_avg,
        "created_at": str(s.created_at),
        "completed_at": str(s.completed_at) if s.completed_at else None,
    } for s in sessions]
