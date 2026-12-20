"""Pydantic request and response schemas for ResumeIQ API."""

from typing import Literal

from pydantic import BaseModel, Field, field_validator


class HealthResponse(BaseModel):
    status: str = Field(..., examples=["ok"])
    service: str = Field(..., examples=["ResumeIQ API"])
    version: str = Field(..., examples=["0.3.0"])
    environment: str = Field(..., examples=["development"])


class ResumeUploadResponse(BaseModel):
    success: bool = True
    filename: str
    file_type: str
    extracted_text: str
    word_count: int
    character_count: int
    message: str


class ErrorResponse(BaseModel):
    success: bool = False
    error: str
    detail: str


class ResumeAnalyzeRequest(BaseModel):
    extracted_text: str = Field(..., description="Plain text extracted from the resume.")
    target_role: str | None = Field(default=None, max_length=150)
    job_description: str | None = Field(default=None, max_length=15000)

    @field_validator("extracted_text")
    @classmethod
    def validate_extracted_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Extracted resume text is required and cannot be empty.")
        if len(cleaned) < 20:
            raise ValueError(
                "Extracted resume text is too short to analyze (minimum 20 characters)."
            )
        return cleaned

    @field_validator("target_role", "job_description")
    @classmethod
    def normalize_optional_text(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned if cleaned else None


class ContactCompleteness(BaseModel):
    status: Literal["Complete", "Partial", "Missing"]
    notes: str = Field(..., min_length=1)


class AnalysisPoint(BaseModel):
    title: str = Field(..., min_length=1)
    detail: str = Field(..., min_length=1)


class ImprovementSuggestion(BaseModel):
    priority: Literal["High", "Medium", "Low"]
    title: str = Field(..., min_length=1)
    detail: str = Field(..., min_length=1)


class CategoryScore(BaseModel):
    category: str = Field(..., min_length=1)
    score: int = Field(..., ge=0, le=100)


class ATSReadability(BaseModel):
    score: int = Field(..., ge=0, le=100)
    assessment: str = Field(..., min_length=1)
    formatting_notes: list[str] = Field(default_factory=list)


class JobMatchAnalysis(BaseModel):
    match_score: int = Field(..., ge=0, le=100)
    matching_skills: list[str] = Field(default_factory=list)
    missing_skills: list[str] = Field(default_factory=list)
    relevant_experience: list[str] = Field(default_factory=list)
    role_specific_recommendations: list[str] = Field(default_factory=list)


class GeminiResumeAnalysis(BaseModel):
    summary: str = Field(..., min_length=1)
    overall_score: int = Field(..., ge=0, le=100)
    contact_completeness: ContactCompleteness
    technical_skills: list[str] = Field(default_factory=list)
    soft_skills: list[str] = Field(default_factory=list)
    education: list[str] = Field(default_factory=list)
    work_experience: list[str] = Field(default_factory=list)
    projects: list[str] = Field(default_factory=list)
    strengths: list[AnalysisPoint] = Field(..., min_length=1)
    weaknesses: list[AnalysisPoint] = Field(..., min_length=1)
    ats_readability: ATSReadability
    missing_or_underrepresented_skills: list[str] = Field(default_factory=list)
    improvement_suggestions: list[ImprovementSuggestion] = Field(..., min_length=1)
    category_scores: list[CategoryScore] = Field(..., min_length=3)
    missing_information_notes: list[str] = Field(default_factory=list)
    job_match: JobMatchAnalysis | None = None


class ResumeAnalyzeResponse(BaseModel):
    success: bool = True
    model: str
    target_role: str | None = None
    has_job_description: bool
    disclaimer: str
    analysis: GeminiResumeAnalysis
