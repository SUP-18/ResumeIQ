"""Automated tests for ResumeIQ FastAPI backend."""

import io

import pymupdf
from docx import Document
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def _create_sample_pdf_bytes(text: str) -> bytes:
    """Generate a valid in-memory PDF containing the given text."""
    doc = pymupdf.open()
    page = doc.new_page()
    page.insert_text((72, 72), text)
    pdf_bytes = doc.tobytes()
    doc.close()
    return pdf_bytes


def _create_sample_docx_bytes(paragraphs: list[str], table_rows: list[list[str]] | None = None) -> bytes:
    """Generate a valid in-memory DOCX containing paragraphs and optional table rows."""
    doc = Document()
    for p in paragraphs:
        doc.add_paragraph(p)
    if table_rows:
        table = doc.add_table(rows=len(table_rows), cols=len(table_rows[0]))
        for r_idx, row in enumerate(table_rows):
            for c_idx, val in enumerate(row):
                table.cell(r_idx, c_idx).text = val
    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()


def test_health_endpoint() -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert "service" in data
    assert "version" in data


def test_upload_valid_pdf() -> None:
    sample_text = "Alex Morgan\nSenior Frontend Engineer\nReact TypeScript Tailwind CSS"
    pdf_bytes = _create_sample_pdf_bytes(sample_text)

    response = client.post(
        "/api/resume/upload",
        files={"file": ("alex_resume.pdf", pdf_bytes, "application/pdf")},
    )

    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["filename"] == "alex_resume.pdf"
    assert data["file_type"] == "pdf"
    assert "Alex Morgan" in data["extracted_text"]
    assert data["word_count"] > 0
    assert data["character_count"] > 0
    assert data["message"] == "Resume text extracted successfully."


def test_upload_valid_docx() -> None:
    docx_bytes = _create_sample_docx_bytes(
        paragraphs=["Alex Morgan", "Staff Frontend Engineer"],
        table_rows=[["Skills", "React, TypeScript, FastAPI"]],
    )

    response = client.post(
        "/api/resume/upload",
        files={
            "file": (
                "alex_resume.docx",
                docx_bytes,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["filename"] == "alex_resume.docx"
    assert data["file_type"] == "docx"
    assert "Staff Frontend Engineer" in data["extracted_text"]
    assert "FastAPI" in data["extracted_text"]
    assert data["word_count"] > 0
    assert data["character_count"] > 0


def test_upload_invalid_file_format() -> None:
    response = client.post(
        "/api/resume/upload",
        files={"file": ("notes.txt", b"plain text resume", "text/plain")},
    )

    assert response.status_code == 400
    data = response.json()
    assert data["success"] is False
    assert data["error"] == "Validation Error"
    assert "PDF" in data["detail"] and "DOCX" in data["detail"]


def test_upload_mismatched_mime_type() -> None:
    pdf_bytes = _create_sample_pdf_bytes("Valid PDF content")
    response = client.post(
        "/api/resume/upload",
        files={"file": ("resume.pdf", pdf_bytes, "text/plain")},
    )

    assert response.status_code == 400
    data = response.json()
    assert data["success"] is False
    assert "MIME type" in data["detail"]


def test_upload_empty_file() -> None:
    response = client.post(
        "/api/resume/upload",
        files={"file": ("empty.pdf", b"", "application/pdf")},
    )

    assert response.status_code == 400
    data = response.json()
    assert data["success"] is False
    assert "empty" in data["detail"].lower()


def test_upload_oversized_file() -> None:
    oversized_bytes = b"%PDF-1.4\n" + (b"0" * (5 * 1024 * 1024 + 100))
    response = client.post(
        "/api/resume/upload",
        files={"file": ("huge_resume.pdf", oversized_bytes, "application/pdf")},
    )

    assert response.status_code == 413
    data = response.json()
    assert data["success"] is False
    assert "5 MB" in data["detail"]


def test_upload_corrupted_pdf() -> None:
    response = client.post(
        "/api/resume/upload",
        files={"file": ("broken.pdf", b"not-a-real-pdf-binary", "application/pdf")},
    )

    assert response.status_code == 422
    data = response.json()
    assert data["success"] is False
    assert data["error"] == "Document Parsing Error"


def test_upload_corrupted_docx() -> None:
    response = client.post(
        "/api/resume/upload",
        files={
            "file": (
                "broken.docx",
                b"not-a-zip-docx-file",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )

    assert response.status_code == 422
    data = response.json()
    assert data["success"] is False
    assert data["error"] == "Document Parsing Error"


def test_upload_blank_pdf_no_text() -> None:
    doc = pymupdf.open()
    doc.new_page()
    blank_pdf = doc.tobytes()
    doc.close()

    response = client.post(
        "/api/resume/upload",
        files={"file": ("blank.pdf", blank_pdf, "application/pdf")},
    )

    assert response.status_code == 422
    data = response.json()
    assert data["success"] is False
    assert "No readable text" in data["detail"]


def test_filename_path_traversal_is_sanitized() -> None:
    pdf_bytes = _create_sample_pdf_bytes("Sanitized Filename Resume")
    response = client.post(
        "/api/resume/upload",
        files={"file": ("../../etc/passwd.pdf", pdf_bytes, "application/pdf")},
    )

    assert response.status_code == 200
    data = response.json()
    assert data["filename"] == "passwd.pdf"
    assert ".." not in data["filename"]
    assert "/" not in data["filename"]
