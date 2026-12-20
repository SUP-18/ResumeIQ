# ResumeIQ Backend (FastAPI)

Stage 2 Python FastAPI backend for **ResumeIQ – AI Resume Analyzer**. Handles resume file validation (PDF and DOCX, max 5 MB) and in-memory text extraction using PyMuPDF and `python-docx`.

## Project Structure

```text
backend/
  app/
    main.py
    routes/
      resume.py
    services/
      pdf_parser.py
      docx_parser.py
      resume_service.py
    utils/
      validators.py
    schemas/
      resume.py
  tests/
    test_resume_api.py
  pytest.ini
  requirements.txt
  .env.example
  README.md
```

## Setup & Installation

1. **Navigate to the backend directory:**
   ```powershell
   cd backend
   ```

2. **Create and activate a virtual environment:**
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```
   *(On macOS/Linux: `source .venv/bin/activate`)*

3. **Install dependencies:**
   ```powershell
   pip install -r requirements.txt
   ```

4. **Configure environment variables:**
   Copy `.env.example` to `.env` and adjust values as needed:
   ```powershell
   Copy-Item .env.example .env
   ```

   | Variable | Default | Description |
   | --- | --- | --- |
   | `APP_NAME` | `ResumeIQ API` | FastAPI application title |
   | `APP_VERSION` | `0.2.0` | API version |
   | `ENVIRONMENT` | `development` | Runtime environment label |
   | `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Allowed frontend origins |
   | `MAX_FILE_SIZE_BYTES` | `5242880` | Max upload size in bytes (5 MB) |

## Running the Server

Start the FastAPI server with Uvicorn from the `backend/` directory:

```powershell
uvicorn app.main:app --reload --port 8000
```

- **Health Check:** `http://127.0.0.1:8000/api/health`
- **Interactive API Docs (Swagger UI):** `http://127.0.0.1:8000/docs`
- **ReDoc:** `http://127.0.0.1:8000/redoc`

## Running Tests

From the `backend/` directory:

```powershell
pytest -v
```

## Connecting the Frontend (Next Integration Step)

1. Ensure the FastAPI server is running on `http://localhost:8000` (with `CORS_ORIGINS` including `http://localhost:5173`).
2. Add an environment variable in the frontend root (e.g., `VITE_API_BASE_URL=http://localhost:8000`).
3. In `src/pages/UploadPage.jsx`, replace the `setTimeout` preview simulation with a `fetch` `POST` request using `FormData` (`formData.append('file', selectedFile)`) to `${import.meta.env.VITE_API_BASE_URL}/api/resume/upload`.
4. Pass the returned `extracted_text`, `word_count`, and `character_count` into the analysis flow once Stage 3 (Gemini AI) and Stage 4 (Supabase) are added.
