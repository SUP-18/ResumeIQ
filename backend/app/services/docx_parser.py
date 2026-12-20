"""In-memory DOCX text extraction using python-docx."""

import io
from zipfile import BadZipFile

from docx import Document
from docx.opc.exceptions import PackageNotFoundError

from app.utils.validators import ResumeParsingError, normalize_extracted_text


def extract_text_from_docx(file_bytes: bytes) -> str:
    """Extract and normalize text from an in-memory DOCX byte buffer."""
    try:
        doc = Document(io.BytesIO(file_bytes))
    except (PackageNotFoundError, BadZipFile, KeyError, ValueError) as exc:
        raise ResumeParsingError(
            "The uploaded DOCX file is corrupted or not a valid Word document."
        ) from exc
    except Exception as exc:
        raise ResumeParsingError(
            "Unable to open the uploaded DOCX document."
        ) from exc

    parts: list[str] = []

    for paragraph in doc.paragraphs:
        if paragraph.text and paragraph.text.strip():
            parts.append(paragraph.text)

    for table in doc.tables:
        for row in table.rows:
            row_cells = [cell.text.strip() for cell in row.cells if cell.text and cell.text.strip()]
            if row_cells:
                parts.append(" | ".join(row_cells))

    normalized = normalize_extracted_text("\n".join(parts))
    if not normalized:
        raise ResumeParsingError(
            "No readable text could be extracted from the DOCX document."
        )
    return normalized
