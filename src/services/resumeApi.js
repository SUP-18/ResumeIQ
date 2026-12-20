const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

function extractErrorMessage(payload, fallback) {
  if (!payload) return fallback;
  if (typeof payload.detail === 'string') return payload.detail;
  if (Array.isArray(payload.detail) && payload.detail.length > 0) {
    return payload.detail.map((item) => item.msg || String(item)).join(' ');
  }
  return payload.error || fallback;
}

/**
 * Upload a PDF or DOCX resume to the FastAPI backend for validation and text extraction.
 * @param {File} file
 */
export async function uploadResume(file) {
  if (!API_BASE_URL) {
    throw new Error('API base URL is not configured. Check VITE_API_BASE_URL in .env.');
  }

  const formData = new FormData();
  formData.append('file', file);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/resume/upload`, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new Error(
      'Unable to connect to the ResumeIQ backend server. Please make sure the FastAPI server is running.'
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(extractErrorMessage(payload, `Upload failed with status ${response.status}.`));
  }

  return payload;
}

/**
 * Analyze extracted resume text using Google Gemini via the FastAPI backend.
 * @param {{ extracted_text: string, target_role?: string, job_description?: string }} params
 */
export async function analyzeResume({ extracted_text, target_role, job_description }) {
  if (!API_BASE_URL) {
    throw new Error('API base URL is not configured. Check VITE_API_BASE_URL in .env.');
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/resume/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        extracted_text,
        target_role: target_role || null,
        job_description: job_description || null,
      }),
    });
  } catch {
    throw new Error(
      'Unable to reach the ResumeIQ backend for AI analysis. Please verify the server is running.'
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(
      extractErrorMessage(payload, `AI analysis failed with status ${response.status}.`)
    );
  }

  return payload;
}

/**
 * Check backend health status.
 */
export async function checkBackendHealth() {
  if (!API_BASE_URL) {
    throw new Error('API base URL is not configured.');
  }

  const response = await fetch(`${API_BASE_URL}/api/health`);
  if (!response.ok) {
    throw new Error(`Health check failed (${response.status}).`);
  }
  return response.json();
}
