# ResumeIQ – AI Resume Analyzer

An AI-powered resume analyzer that helps job seekers evaluate their resumes, identify skill gaps, and improve their job readiness with intelligent feedback powered by Google Gemini.

## 🌐 Live Demo

**[Try ResumeIQ](https://resume-iq-neon-sigma.vercel.app/)**
(need to create and login with valid emails)
## ✨ Features

- **AI-Powered Resume Analysis:** Analyze resumes using Google Gemini.
- **Resume Upload:** Supports PDF and DOCX formats.
- **Resume Scoring:** Evaluate resumes with structured feedback and scores.
- **Skills Analysis:** Identify technical skills, soft skills, and missing skills.
- **Improvement Suggestions:** Receive actionable recommendations to improve your resume.
- **Job Description Matching:** Compare your resume against a job description and identify matching and missing skills.
- **User Authentication:** Secure signup, login, logout, and password recovery.
- **Analysis History:** Save and revisit previous resume analyses.
- **User Profile:** Manage your account information.

## 📄 Supported File Formats

ResumeIQ currently supports:

- **PDF (.pdf)**
- **Microsoft Word (.docx)**

Maximum upload size: 5 MB per resume.

## 🛠️ Tech Stack

### Frontend
- React 19
- Vite
- JavaScript
- Tailwind CSS
- Recharts
- Lucide React

### Backend
- Python
- FastAPI
- PyMuPDF
- python-docx

### AI Integration
- Google Gemini API

### Database & Authentication
- Supabase

### Deployment
- Vercel – Frontend
- Render – Backend

## 📡 API Documentation

The backend provides interactive API documentation through Swagger UI.

[Explore API Documentation](https://resumeiq-backend-1f2l.onrender.com/docs)

## 🏗️ How It Works

1. Users upload their resumes through the frontend.
2. The resume is sent to the FastAPI backend.
3. The backend extracts text from the uploaded document.
4. Google Gemini analyzes the resume and generates structured feedback.
5. Results are displayed in the dashboard.
6. Supabase stores user profiles and resume analysis history.

## 🏗️ Project Architecture

ResumeIQ follows a full-stack architecture connecting the frontend, backend, AI service, and database.

```text
             User
              |
              v
       React + Vite
         Frontend
              |
              v
        FastAPI Backend
              |
       +------+------+
       |             |
       v             v
  Google Gemini   Resume Parser
    AI Analysis   (PDF / DOCX)
       |
       v
  Structured Analysis
       |
       v
   Supabase Database
  (Authentication & History)
```

## 📁 Project Structure

```text
ResumeIQ/
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── services/
│   │   └── main.py
│   └── requirements.txt
├── src/
│   ├── components/
│   ├── pages/
│   └── services/
├── supabase/
│   └── migrations/
├── public/
├── .env.example
├── package.json
└── README.md
```

## 🚀 Local Setup

### Prerequisites
- Node.js and npm
- Python
- Supabase account
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/SUP-18/ResumeIQ.git
cd ResumeIQ
```

### 2. Install frontend dependencies

```bash
npm install
```

Configure the root `.env` file using `.env.example`.

### 3. Set up the backend

```bash
cd backend
pip install -r requirements.txt
```

Configure `backend/.env` using `backend/.env.example`.

### 4. Run the backend

From the project root:

```bash
uvicorn app.main:app --app-dir backend --reload
```

### 5. Run the frontend

In another terminal, from the project root:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.


## 🧪 Testing

- Backend tests using Pytest.
- Frontend production build verification.
- Resume upload and AI analysis testing.
- Authentication and database persistence testing.

## 🔐 Environment Variables

**Frontend (`.env`)**

- `VITE_API_BASE_URL`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

**Backend (`backend/.env`)**

- `GEMINI_API_KEY`
- `GEMINI_MODEL`
- `GEMINI_TIMEOUT_SECONDS`

Never commit real API keys, passwords, or private credentials.


## 🔒 Security & Privacy

- API keys are stored securely using environment variables.
- Gemini API credentials are never exposed in the frontend.
- Supabase Row Level Security (RLS) protects user data.
- Environment files containing secrets are excluded from Git.

## 🔮 Future Improvements

- Detailed multi-role matching and career-fit analysis.
- Personalized AI-powered career roadmaps.
- Advanced job description matching.
- Downloadable PDF resume analysis reports.


## 🙏 Acknowledgements

Built with the help of these amazing technologies and platforms:

- [React](https://react.dev/)
- [Vite](https://vite.dev/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [Google Gemini](https://ai.google.dev/)
- [Supabase](https://supabase.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Vercel](https://vercel.com/)
- [Render](https://render.com/)

## 👩‍💻 Author

**Supraja Raj**

- GitHub: [SUP-18](https://github.com/SUP-18)

---
