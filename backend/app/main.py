"""FastAPI application entry point for ResumeIQ."""

import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.routes.resume import router as resume_router
from app.schemas.resume import ErrorResponse, HealthResponse
from app.services.gemini_service import AIServiceError
from app.utils.validators import ResumeParsingError, ResumeValidationError

BACKEND_DIR = Path(__file__).resolve().parent.parent
BACKEND_ENV_PATH = BACKEND_DIR / ".env"
load_dotenv(dotenv_path=BACKEND_ENV_PATH)

APP_NAME = os.getenv("APP_NAME", "ResumeIQ API")
APP_VERSION = os.getenv("APP_VERSION", "0.3.0")
ENVIRONMENT = os.getenv("ENVIRONMENT", "development")

raw_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
)
ALLOWED_ORIGINS = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]

app = FastAPI(
    title=APP_NAME,
    version=APP_VERSION,
    description="Stage 2 backend API for ResumeIQ: resume validation and text extraction.",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(ResumeValidationError)
async def validation_error_handler(
    _request: Request, exc: ResumeValidationError
) -> JSONResponse:
    payload = ErrorResponse(
        success=False,
        error="Validation Error",
        detail=exc.message,
    )
    return JSONResponse(status_code=exc.status_code, content=payload.model_dump())


@app.exception_handler(ResumeParsingError)
async def parsing_error_handler(
    _request: Request, exc: ResumeParsingError
) -> JSONResponse:
    payload = ErrorResponse(
        success=False,
        error="Document Parsing Error",
        detail=exc.message,
    )
    return JSONResponse(status_code=exc.status_code, content=payload.model_dump())


@app.exception_handler(AIServiceError)
async def ai_service_error_handler(
    _request: Request, exc: AIServiceError
) -> JSONResponse:
    payload = ErrorResponse(
        success=False,
        error=exc.error,
        detail=exc.message,
    )
    return JSONResponse(status_code=exc.status_code, content=payload.model_dump())


@app.exception_handler(Exception)
async def generic_error_handler(_request: Request, _exc: Exception) -> JSONResponse:
    payload = ErrorResponse(
        success=False,
        error="Internal Server Error",
        detail="An unexpected error occurred while processing your request.",
    )
    return JSONResponse(status_code=500, content=payload.model_dump())


@app.get("/api/health", response_model=HealthResponse, tags=["Health"])
async def health_check() -> HealthResponse:
    """Return service health and configuration status."""
    return HealthResponse(
        status="ok",
        service=APP_NAME,
        version=APP_VERSION,
        environment=ENVIRONMENT,
    )


app.include_router(resume_router)
