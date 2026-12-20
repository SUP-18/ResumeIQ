"""In-memory PDF text extraction using PyMuPDF."""

import pymupdf

from app.utils.validators import ResumeParsingError, normalize_extracted_text


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract and normalize text from an in-memory PDF byte buffer."""
    try:
        doc = pymupdf.open(stream=file_bytes, filetype="pdf")
    except Exception as exc:
        raise ResumeParsingError(
            "The uploaded PDF file is corrupted or unreadable."
        ) from exc

    try:
        if doc.needs_pass:
            raise ResumeParsingError(
                "Password-protected PDF files are not supported. Please upload an unlocked PDF."
            )

        if doc.page_count == 0:
            raise ResumeParsingError("The uploaded PDF contains no pages.")

        pages_text: list[str] = []
        for page in doc:
            page_text = page.get_text("text") or ""
            if page_text.strip():
                pages_text.append(page_text)

        normalized = normalize_extracted_text("\n\n".join(pages_text))
        if not normalized:
            raise ResumeParsingError(
                "No readable text could be extracted from the PDF. "
                "Please ensure it is not a scanned image-only document."
            )
        return normalized
    except ResumeParsingError:
        raise
    except Exception as exc:
        raise ResumeParsingError(
            "Failed to read text content from the PDF document."
        ) from exc
    finally:
        doc.close()
