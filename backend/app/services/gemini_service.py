"""Google Gemini AI integration for structured resume analysis."""

import asyncio
import logging
import os
import re
from concurrent.futures import ThreadPoolExecutor

from google import genai
from google.genai import errors as genai_errors
from google.genai import types
from pydantic import ValidationError

from app.schemas.resume import GeminiResumeAnalysis, ResumeAnalyzeResponse

logger = logging.getLogger("resumeiq.gemini")

DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"
DEFAULT_TIMEOUT_SECONDS = 30.0
SCORE_DISCLAIMER = (
    "Scores are AI-generated estimates based on resume text and general best practices, "
    "not actual employer ATS results."
)

_executor = ThreadPoolExecutor(max_workers=4)


class AIServiceError(Exception):
    """Raised when Gemini configuration, API call, or response validation fails."""

    def __init__(self, message: str, status_code: int = 502, error: str = "AI Service Error") -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.error = error


def _sanitize_error_message(raw_message: str, api_key: str | None = None) -> str:
    """Remove any API key or credential-like substrings from diagnostic messages."""
    sanitized = raw_message or ""
    if api_key:
        sanitized = sanitized.replace(api_key, "[REDACTED]")
    sanitized = re.sub(r"AIza[0-9A-Za-z_\-]{10,}", "[REDACTED_KEY]", sanitized)
    sanitized = re.sub(r"(?i)(api[_-]?key\s*[=:]\s*)[^\s,;'\"]+", r"\1[REDACTED]", sanitized)
    return sanitized.strip()


def _get_gemini_api_key() -> str:
    raw_key = os.getenv("GEMINI_API_KEY")
    if raw_key is None or not raw_key.strip():
        raise AIServiceError(
            "Gemini API key is missing on the server. Set GEMINI_API_KEY in backend/.env.",
            status_code=503,
            error="AI Configuration Error",
        )

    api_key = raw_key.strip()
    if (
        api_key == "your_gemini_api_key_here"
        or api_key.lower().startswith("your_")
        or any(ch.isspace() for ch in api_key)
        or len(api_key) < 10
    ):
        raise AIServiceError(
            "Gemini API key is incorrectly configured on the server. "
            "Update GEMINI_API_KEY in backend/.env with a valid key.",
            status_code=503,
            error="AI Configuration Error",
        )
    return api_key


def _get_gemini_model() -> str:
    return os.getenv("GEMINI_MODEL", DEFAULT_GEMINI_MODEL).strip() or DEFAULT_GEMINI_MODEL


def _get_timeout_seconds() -> float:
    raw = os.getenv("GEMINI_TIMEOUT_SECONDS", str(DEFAULT_TIMEOUT_SECONDS))
    try:
        val = float(raw)
        return val if val > 0 else DEFAULT_TIMEOUT_SECONDS
    except ValueError:
        return DEFAULT_TIMEOUT_SECONDS


def _build_analysis_prompt(
    extracted_text: str,
    target_role: str | None,
    job_description: str | None,
) -> str:
    role_section = f"Target Role: {target_role}" if target_role else "Target Role: Not specified"
    jd_section = (
        f"Job Description:\n{job_description}"
        if job_description
        else "Job Description: Not provided (set job_match to null)."
    )

    return f"""You are an expert technical recruiter and resume evaluator.
Analyze the following extracted resume text and return ONLY valid JSON matching the requested schema.

CRITICAL RULES:
1. Base every finding strictly on the provided resume text. NEVER invent candidate qualifications, experience, metrics, achievements, or certifications.
2. Clearly distinguish missing information (e.g., no projects section, no target job description, missing dates) from negative assessments. Put missing-section observations in missing_information_notes.
3. For contact_completeness, report status ("Complete", "Partial", or "Missing") and concise notes (e.g., "Includes email and LinkedIn; phone number not listed") WITHOUT unnecessarily repeating personal email addresses, phone numbers, or street addresses.
4. Provide 5 category_scores entries covering: "ATS Compatibility", "Keyword & Skill Alignment", "Impact & Metrics", "Formatting & Structure", and "Clarity & Conciseness" (each 0-100).
5. If a Job Description is NOT provided, set "job_match" to null.
6. If a Job Description IS provided, populate "job_match" with match_score (0-100), matching_skills, missing_skills, relevant_experience, and role_specific_recommendations.

{role_section}

{jd_section}

Extracted Resume Text:
\"\"\"
{extracted_text}
\"\"\"
"""


def _call_gemini_sync(
    api_key: str,
    model: str,
    prompt: str,
    timeout_seconds: float,
) -> str:
    client = genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(timeout=int(timeout_seconds * 1000)),
    )
    response = client.models.generate_content(
        model=model,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.2,
            response_mime_type="application/json",
            response_schema=GeminiResumeAnalysis,
        ),
    )
    return response.text or ""


def _map_genai_api_error(
    exc: genai_errors.APIError,
    model: str,
    api_key: str | None = None,
) -> AIServiceError:
    status = getattr(exc, "code", None) or getattr(exc, "status_code", None)
    upstream_msg = getattr(exc, "message", None) or str(exc)
    sanitized_msg = _sanitize_error_message(upstream_msg, api_key=api_key)
    msg_lower = sanitized_msg.lower()

    logger.error(
        "Gemini API call failed: exception=%s status=%s model=%s detail=%s",
        type(exc).__name__,
        status,
        model,
        sanitized_msg,
    )

    if status == 429 or "resource_exhausted" in msg_lower or "rate limit" in msg_lower:
        return AIServiceError(
            "AI analysis rate limit exceeded. Please wait a moment and try again.",
            status_code=429,
            error="AI Rate Limit Exceeded",
        )
    if status in (408, 504) or "timeout" in msg_lower or "deadline" in msg_lower:
        return AIServiceError(
            "AI analysis request timed out. Please try again.",
            status_code=504,
            error="AI Request Timeout",
        )
    if status in (401, 403) or "api_key_invalid" in msg_lower or "permission_denied" in msg_lower:
        return AIServiceError(
            "Gemini API key was rejected or lacks permission for this model.",
            status_code=502,
            error="AI Authentication Error",
        )
    if status == 404 or "not_found" in msg_lower:
        return AIServiceError(
            f"Configured Gemini model '{model}' is unavailable or not found. "
            "Update GEMINI_MODEL in backend/.env.",
            status_code=502,
            error="AI Model Unavailable",
        )
    if status == 400 or "invalid_argument" in msg_lower:
        return AIServiceError(
            f"Gemini rejected the analysis request (400): {sanitized_msg}",
            status_code=502,
            error="AI Request Error",
        )

    return AIServiceError(
        f"Upstream Gemini API error (status {status or 'unknown'}): {sanitized_msg}",
        status_code=502,
        error="AI Service Error",
    )


async def analyze_resume_with_gemini(
    extracted_text: str,
    target_role: str | None = None,
    job_description: str | None = None,
) -> ResumeAnalyzeResponse:
    """Call Google Gemini to analyze extracted resume text and validate structured JSON."""
    api_key = _get_gemini_api_key()
    model = _get_gemini_model()
    timeout_seconds = _get_timeout_seconds()
    prompt = _build_analysis_prompt(extracted_text, target_role, job_description)

    loop = asyncio.get_running_loop()
    try:
        raw_json = await asyncio.wait_for(
            loop.run_in_executor(
                _executor,
                _call_gemini_sync,
                api_key,
                model,
                prompt,
                timeout_seconds,
            ),
            timeout=timeout_seconds,
        )
    except (TimeoutError, asyncio.TimeoutError) as exc:
        logger.error("Gemini API call timed out: exception=%s model=%s", type(exc).__name__, model)
        raise AIServiceError(
            "AI analysis timed out before a response was received.",
            status_code=504,
            error="AI Request Timeout",
        ) from exc
    except genai_errors.APIError as exc:
        raise _map_genai_api_error(exc, model=model, api_key=api_key) from exc
    except AIServiceError:
        raise
    except Exception as exc:
        sanitized = _sanitize_error_message(str(exc), api_key=api_key)
        logger.error(
            "Unexpected Gemini service error: exception=%s model=%s detail=%s",
            type(exc).__name__,
            model,
            sanitized,
        )
        raise AIServiceError(
            f"Unexpected error during AI analysis ({type(exc).__name__}).",
            status_code=502,
            error="AI Service Error",
        ) from exc

    if not raw_json or not raw_json.strip():
        raise AIServiceError(
            "The AI service returned an empty response.",
            status_code=502,
            error="Invalid AI Response",
        )

    try:
        parsed_analysis = GeminiResumeAnalysis.model_validate_json(raw_json)
    except (ValidationError, ValueError) as exc:
        logger.error("Gemini response failed schema validation: %s", type(exc).__name__)
        raise AIServiceError(
            "The AI service returned malformed or incomplete analysis data.",
            status_code=502,
            error="Invalid AI Response",
        ) from exc

    if not job_description:
        parsed_analysis.job_match = None

    return ResumeAnalyzeResponse(
        success=True,
        model=model,
        target_role=target_role,
        has_job_description=bool(job_description),
        disclaimer=SCORE_DISCLAIMER,
        analysis=parsed_analysis,
    )
