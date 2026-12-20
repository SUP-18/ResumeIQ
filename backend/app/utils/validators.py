"""Validation and text-normalization utilities for uploaded resumes."""

import os
import re
from pathlib import PurePosixPath

DEFAULT_MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB

ALLOWED_EXTENSIONS = {".pdf", ".docx"}

ALLOWED_MIME_TYPES = {
    ".pdf": {"application/pdf"},
    ".docx": {
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    },
}


class ResumeValidationError(Exception):
    """Raised when an uploaded file fails validation checks."""

    def __init__(self, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class ResumeParsingError(Exception):
    """Raised when a document cannot be parsed or yields no readable text."""

    def __init__(self, message: str, status_code: int = 422) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def get_max_file_size_bytes() -> int:
    """Return configured maximum upload size in bytes."""
    raw = os.getenv("MAX_FILE_SIZE_BYTES", str(DEFAULT_MAX_FILE_SIZE_BYTES))
    try:
        value = int(raw)
        return value if value > 0 else DEFAULT_MAX_FILE_SIZE_BYTES
    except ValueError:
        return DEFAULT_MAX_FILE_SIZE_BYTES


def sanitize_filename(raw_filename: str | None) -> str:
    """Return a safe display-only filename without directory traversal components."""
    if not raw_filename:
        return "resume"
    normalized = raw_filename.replace("\\", "/")
    basename = PurePosixPath(normalized).name
    cleaned = re.sub(r"[^\w.\- ()]", "_", basename).strip()
    return cleaned or "resume"


def validate_resume_file(
    filename: str | None,
    content_type: str | None,
    file_bytes: bytes,
) -> tuple[str, str]:
    """Validate filename extension, MIME type, and size.

    Returns a tuple of ``(safe_filename, file_type)`` where ``file_type`` is
    ``"pdf"`` or ``"docx"``.
    """
    if not filename or not filename.strip():
        raise ResumeValidationError("A file with a valid filename is required.", status_code=400)

    safe_name = sanitize_filename(filename)
    ext = PurePosixPath(safe_name.lower()).suffix

    if ext not in ALLOWED_EXTENSIONS:
        raise ResumeValidationError(
            "Unsupported file format. Only PDF (.pdf) and DOCX (.docx) files are allowed.",
            status_code=400,
        )

    if content_type:
        normalized_mime = content_type.split(";")[0].strip().lower()
        if normalized_mime not in ALLOWED_MIME_TYPES[ext]:
            raise ResumeValidationError(
                f"Invalid MIME type '{normalized_mime}' for {ext.upper()} file.",
                status_code=400,
            )

    if len(file_bytes) == 0:
        raise ResumeValidationError(
            "The uploaded file is empty (0 bytes). Please upload a valid resume.",
            status_code=400,
        )

    max_bytes = get_max_file_size_bytes()
    if len(file_bytes) > max_bytes:
        max_mb = max_bytes / (1024 * 1024)
        raise ResumeValidationError(
            f"File size exceeds the maximum allowed limit of {max_mb:.0f} MB.",
            status_code=413,
        )

    return safe_name, ext.lstrip(".")


def normalize_extracted_text(raw_text: str) -> str:
    """Normalize whitespace and line breaks in extracted resume text."""
    if not raw_text:
        return ""
    text = raw_text.replace("\r\n", "\n").replace("\r", "\n")
    lines = [re.sub(r"[ \t]+", " ", line).strip() for line in text.split("\n")]
    collapsed = "\n".join(lines)
    collapsed = re.sub(r"\n{3,}", "\n\n", collapsed)
    return collapsed.strip()
