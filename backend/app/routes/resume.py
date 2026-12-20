"""Resume upload, text extraction, and AI analysis API routes."""

from fastapi import APIRouter, File, UploadFile

from app.schemas.resume import (
    ErrorResponse,
    ResumeAnalyzeRequest,
    ResumeAnalyzeResponse,
    ResumeUploadResponse,
)
from app.services.gemini_service import analyze_resume_with_gemini
from app.services.resume_service import process_resume_upload

router = APIRouter(prefix="/api/resume", tags=["Resume"])


@router.post(
    "/upload",
    response_model=ResumeUploadResponse,
    responses={
        400: {"model": ErrorResponse, "description": "Invalid or empty file"},
        413: {"model": ErrorResponse, "description": "File exceeds 5 MB limit"},
        422: {"model": ErrorResponse, "description": "Corrupted or unreadable document"},
    },
    summary="Upload and extract text from a PDF or DOCX resume",
)
async def upload_resume(file: UploadFile = File(...)) -> ResumeUploadResponse:
    """Validate a PDF or DOCX resume upload in memory and return extracted text."""
    try:
        file_bytes = await file.read()
    finally:
        await file.close()

    return process_resume_upload(
        filename=file.filename,
        content_type=file.content_type,
        file_bytes=file_bytes,
    )


@router.post(
    "/analyze",
    response_model=ResumeAnalyzeResponse,
    responses={
        422: {"model": ErrorResponse, "description": "Invalid request payload"},
        429: {"model": ErrorResponse, "description": "AI rate limit exceeded"},
        502: {"model": ErrorResponse, "description": "Invalid or failed AI response"},
        503: {"model": ErrorResponse, "description": "AI service not configured"},
        504: {"model": ErrorResponse, "description": "AI request timed out"},
    },
    summary="Analyze extracted resume text using Google Gemini AI",
)
async def analyze_resume(payload: ResumeAnalyzeRequest) -> ResumeAnalyzeResponse:
    """Run structured Gemini AI analysis on already-extracted resume text."""
    return await analyze_resume_with_gemini(
        extracted_text=payload.extracted_text,
        target_role=payload.target_role,
        job_description=payload.job_description,
    )
