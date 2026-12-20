"""Mocked unit & integration tests for Gemini AI resume analysis endpoint."""

import json
from unittest.mock import patch

from fastapi.testclient import TestClient
from google.genai import errors as genai_errors

from app.main import app

client = TestClient(app)

SAMPLE_RESUME_TEXT = (
    "Alex Morgan\n"
    "Senior Frontend Engineer with 6 years of experience building React and TypeScript web apps.\n"
    "Experience: Built design systems, improved Core Web Vitals, mentored 4 engineers.\n"
    "Education: B.S. Computer Science."
)


def _valid_ai_payload(include_job_match: bool = False) -> dict:
    payload = {
        "summary": "Experienced frontend engineer specializing in React and TypeScript.",
        "overall_score": 84,
        "contact_completeness": {
            "status": "Partial",
            "notes": "Name is present; email, phone, and portfolio links were not included in the excerpt.",
        },
        "technical_skills": ["React", "TypeScript", "Design Systems", "Web Performance"],
        "soft_skills": ["Mentorship", "Cross-functional Collaboration"],
        "education": ["B.S. Computer Science"],
        "work_experience": [
            "6 years building React and TypeScript web applications",
            "Built design systems and improved Core Web Vitals",
        ],
        "projects": [],
        "strengths": [
            {
                "title": "Clear frontend specialization",
                "detail": "Demonstrates sustained experience with React, TypeScript, and performance.",
            }
        ],
        "weaknesses": [
            {
                "title": "Limited quantified metrics",
                "detail": "Adding percentage improvements for Core Web Vitals would strengthen impact.",
            }
        ],
        "ats_readability": {
            "score": 88,
            "assessment": "Clean plain-text hierarchy with standard section labels.",
            "formatting_notes": ["Standard Experience and Education headings detected."],
        },
        "missing_or_underrepresented_skills": ["Automated E2E Testing"],
        "improvement_suggestions": [
            {
                "priority": "High",
                "title": "Quantify performance gains",
                "detail": "Specify measurable LCP or bundle-size improvements.",
            }
        ],
        "category_scores": [
            {"category": "ATS Compatibility", "score": 88},
            {"category": "Keyword & Skill Alignment", "score": 82},
            {"category": "Impact & Metrics", "score": 76},
            {"category": "Formatting & Structure", "score": 86},
            {"category": "Clarity & Conciseness", "score": 85},
        ],
        "missing_information_notes": [
            "No dedicated Projects section was found in the provided text."
        ],
        "job_match": None,
    }

    if include_job_match:
        payload["job_match"] = {
            "match_score": 82,
            "matching_skills": ["React", "TypeScript", "Design Systems"],
            "missing_skills": ["Playwright"],
            "relevant_experience": ["6 years of React and TypeScript frontend engineering"],
            "role_specific_recommendations": [
                "Highlight any automated testing experience if applicable."
            ],
        }
    return payload


def test_analyze_success_without_job_description(monkeypatch) -> None:
    monkeypatch.setenv("GEMINI_API_KEY", "test-mock-key-only")
    mock_json = json.dumps(_valid_ai_payload(include_job_match=False))

    with patch("app.services.gemini_service._call_gemini_sync", return_value=mock_json):
        response = client.post(
            "/api/resume/analyze",
            json={
                "extracted_text": SAMPLE_RESUME_TEXT,
                "target_role": "Senior Frontend Engineer",
            },
        )

    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["has_job_description"] is False
    assert "estimates" in data["disclaimer"].lower()
    assert data["analysis"]["overall_score"] == 84
    assert data["analysis"]["job_match"] is None
    assert "React" in data["analysis"]["technical_skills"]


def test_analyze_success_with_job_description(monkeypatch) -> None:
    monkeypatch.setenv("GEMINI_API_KEY", "test-mock-key-only")
    mock_json = json.dumps(_valid_ai_payload(include_job_match=True))

    with patch("app.services.gemini_service._call_gemini_sync", return_value=mock_json):
        response = client.post(
            "/api/resume/analyze",
            json={
                "extracted_text": SAMPLE_RESUME_TEXT,
                "target_role": "Staff Frontend Engineer",
                "job_description": "Seeking React, TypeScript, Design Systems, and Playwright.",
            },
        )

    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["has_job_description"] is True
    assert data["analysis"]["job_match"] is not None
    assert data["analysis"]["job_match"]["match_score"] == 82
    assert "Playwright" in data["analysis"]["job_match"]["missing_skills"]


def test_analyze_missing_api_key(monkeypatch) -> None:
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)

    response = client.post(
        "/api/resume/analyze",
        json={"extracted_text": SAMPLE_RESUME_TEXT},
    )

    assert response.status_code == 503
    data = response.json()
    assert data["success"] is False
    assert data["error"] == "AI Configuration Error"
    assert "missing" in data["detail"].lower()


def test_analyze_incorrectly_configured_api_key(monkeypatch) -> None:
    monkeypatch.setenv("GEMINI_API_KEY", "your_gemini_api_key_here")

    response = client.post(
        "/api/resume/analyze",
        json={"extracted_text": SAMPLE_RESUME_TEXT},
    )

    assert response.status_code == 503
    data = response.json()
    assert data["success"] is False
    assert data["error"] == "AI Configuration Error"
    assert "incorrectly configured" in data["detail"].lower()
    assert "your_gemini_api_key_here" not in response.text


def test_backend_env_path_is_absolute_and_loads_from_any_cwd(tmp_path, monkeypatch) -> None:
    from dotenv import load_dotenv

    from app.main import BACKEND_ENV_PATH

    assert BACKEND_ENV_PATH.is_absolute()
    assert BACKEND_ENV_PATH.name == ".env"
    assert BACKEND_ENV_PATH.parent.name == "backend"

    fake_env = tmp_path / ".env"
    fake_env.write_text("GEMINI_API_KEY=mock-configured-key-12345\n", encoding="utf-8")
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.chdir(tmp_path.parent)

    loaded = load_dotenv(dotenv_path=fake_env, override=True)
    assert loaded is True

    import os

    assert os.getenv("GEMINI_API_KEY") == "mock-configured-key-12345"


def test_analyze_invalid_ai_json(monkeypatch) -> None:
    monkeypatch.setenv("GEMINI_API_KEY", "test-mock-key-only")

    with patch("app.services.gemini_service._call_gemini_sync", return_value="{not valid json"):
        response = client.post(
            "/api/resume/analyze",
            json={"extracted_text": SAMPLE_RESUME_TEXT},
        )

    assert response.status_code == 502
    data = response.json()
    assert data["success"] is False
    assert data["error"] == "Invalid AI Response"


def test_analyze_incomplete_ai_json_rejected(monkeypatch) -> None:
    monkeypatch.setenv("GEMINI_API_KEY", "test-mock-key-only")
    incomplete = json.dumps({"summary": "Only summary", "overall_score": 150})

    with patch("app.services.gemini_service._call_gemini_sync", return_value=incomplete):
        response = client.post(
            "/api/resume/analyze",
            json={"extracted_text": SAMPLE_RESUME_TEXT},
        )

    assert response.status_code == 502
    data = response.json()
    assert data["success"] is False
    assert data["error"] == "Invalid AI Response"


def test_analyze_timeout(monkeypatch) -> None:
    monkeypatch.setenv("GEMINI_API_KEY", "test-mock-key-only")

    with patch("app.services.gemini_service._call_gemini_sync", side_effect=TimeoutError("timed out")):
        response = client.post(
            "/api/resume/analyze",
            json={"extracted_text": SAMPLE_RESUME_TEXT},
        )

    assert response.status_code == 504
    data = response.json()
    assert data["success"] is False
    assert data["error"] == "AI Request Timeout"


def test_analyze_rate_limit(monkeypatch) -> None:
    monkeypatch.setenv("GEMINI_API_KEY", "test-mock-key-only")
    rate_limit_exc = genai_errors.ClientError(429, {"error": {"message": "RESOURCE_EXHAUSTED"}})

    with patch("app.services.gemini_service._call_gemini_sync", side_effect=rate_limit_exc):
        response = client.post(
            "/api/resume/analyze",
            json={"extracted_text": SAMPLE_RESUME_TEXT},
        )

    assert response.status_code == 429
    data = response.json()
    assert data["success"] is False
    assert data["error"] == "AI Rate Limit Exceeded"


def test_analyze_missing_resume_text() -> None:
    response = client.post(
        "/api/resume/analyze",
        json={"extracted_text": "   "},
    )

    assert response.status_code == 422


def test_analyze_model_not_found_returns_clear_error(monkeypatch) -> None:
    monkeypatch.setenv("GEMINI_API_KEY", "test-mock-key-only")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-2.5-flash")
    not_found_exc = genai_errors.ClientError(
        404, {"error": {"message": "Model not found", "status": "NOT_FOUND"}}
    )

    with patch("app.services.gemini_service._call_gemini_sync", side_effect=not_found_exc):
        response = client.post(
            "/api/resume/analyze",
            json={"extracted_text": SAMPLE_RESUME_TEXT},
        )

    assert response.status_code == 502
    data = response.json()
    assert data["success"] is False
    assert data["error"] == "AI Model Unavailable"
    assert "gemini-2.5-flash" in data["detail"]


def test_analyze_auth_error_does_not_leak_key(monkeypatch, caplog) -> None:
    fake_secret = "AIzaFakeSecretKeyForTesting123456"
    monkeypatch.setenv("GEMINI_API_KEY", fake_secret)
    auth_exc = genai_errors.ClientError(
        403,
        {"error": {"message": f"API_KEY_INVALID for api_key={fake_secret}", "status": "PERMISSION_DENIED"}},
    )

    with patch("app.services.gemini_service._call_gemini_sync", side_effect=auth_exc):
        response = client.post(
            "/api/resume/analyze",
            json={"extracted_text": SAMPLE_RESUME_TEXT},
        )

    assert response.status_code == 502
    data = response.json()
    assert data["error"] == "AI Authentication Error"
    assert fake_secret not in response.text
    assert fake_secret not in caplog.text
