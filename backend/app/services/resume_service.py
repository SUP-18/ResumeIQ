"""Service layer coordinating resume validation and text extraction."""

from app.schemas.resume import ResumeUploadResponse
from app.services.docx_parser import extract_text_from_docx
from app.services.pdf_parser import extract_text_from_pdf
from app.utils.validators import ResumeValidationError, validate_resume_file

PARSERS = {
    "pdf": extract_text_from_pdf,
    "docx": extract_text_from_docx,
}


def process_resume_upload(
    filename: str | None,
    content_type: str | None,
    file_bytes: bytes,
) -> ResumeUploadResponse:
    """Validate an uploaded resume and extract normalized text and metadata."""
    safe_filename, file_type = validate_resume_file(
        filename=filename,
        content_type=content_type,
        file_bytes=file_bytes,
    )

    parser = PARSERS.get(file_type)
    if parser is None:
        raise ResumeValidationError(
            "Unsupported file format. Only PDF and DOCX files are supported.",
            status_code=400,
        )

    extracted_text = parser(file_bytes)
    word_count = len(extracted_text.split()) if extracted_text else 0
    character_count = len(extracted_text)

    return ResumeUploadResponse(
        success=True,
        filename=safe_filename,
        file_type=file_type,
        extracted_text=extracted_text,
        word_count=word_count,
        character_count=character_count,
        message="Resume text extracted successfully.",
    )
