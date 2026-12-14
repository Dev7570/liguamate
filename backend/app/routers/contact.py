"""Contact Router - Public landing page contact submissions"""

import logging
from fastapi import APIRouter, Depends, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.contact import ContactMessage

logger = logging.getLogger("linguamate")
router = APIRouter(prefix="/contact", tags=["Contact"])


class ContactSubmissionRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    topic: str = Field(default="General Inquiry", min_length=2, max_length=80)
    message: str = Field(..., min_length=10, max_length=2000)


@router.post("", status_code=status.HTTP_201_CREATED)
async def submit_contact_message(
    payload: ContactSubmissionRequest,
    db: AsyncSession = Depends(get_db),
):
    """Store a public contact message from the LinguaMateAI landing page."""
    entry = ContactMessage(
        name=payload.name.strip(),
        email=str(payload.email).strip().lower(),
        topic=payload.topic.strip(),
        message=payload.message.strip(),
    )
    db.add(entry)
    await db.commit()
    logger.info("Contact message saved (%s) from %s", entry.topic, entry.email)

    return {
        "ok": True,
        "id": entry.id,
        "message": "Thanks for reaching out! Dev Gupta has received your message.",
    }
