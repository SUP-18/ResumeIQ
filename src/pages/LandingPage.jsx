import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  Target,
  Sparkles,
  UploadCloud,
  BarChart3,
  ShieldCheck,
  Zap,
  Layers,
} from 'lucide-react';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

const FEATURES = [
  {
    icon: FileSearch,
    title: 'ATS Compatibility Audit',
    description:
      'Detect formatting bottlenecks, section structure issues, and readability gaps before your resume reaches a recruiter.',
  },
  {
    icon: Target,
    title: 'Job Description Matching',
    description:
      'Compare your resume against any target role description to surface keyword alignment and missing core competencies.',
  },
  {
    icon: BarChart3,
    title: 'Actionable Score Breakdown',
    description:
      'Review clear category scores across impact metrics, clarity, formatting, and technical skill coverage.',
  },
  {
    icon: Sparkles,
    title: 'Prioritized Improvements',
    description:
      'Receive structured, high-impact recommendations so you know exactly which bullet points to refine first.',
  },
];

const STEPS = [
  {
    step: '01',
    icon: UploadCloud,
    title: 'Upload your resume',
    description: 'Drop in a PDF or DOCX resume and optionally paste the job description you are targeting.',
  },
  {
    step: '02',
    icon: Layers,
    title: 'Structured evaluation',
    description: 'ResumeIQ evaluates formatting, skills coverage, quantified impact, and role alignment.',
  },
  {
    step: '03',
    icon: CheckCircle2,
    title: 'Refine with confidence',
    description: 'Review your score breakdown, close skill gaps, and track improvements across versions.',
  },
];

const BENEFITS = [
  'Designed for modern applicant tracking systems (ATS)',
  'Clear skill gap detection without guesswork',
  'Track score progression across multiple resume drafts',
  'Clean, distraction-free workspace built for speed',
];

export function LandingPage({ onNavigate, isAuthenticated = false }) {
  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <BrandLogo onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-slate-900 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">
              How It Works
            </a>
            <a href="#benefits" className="hover:text-slate-900 transition-colors">
              Benefits
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <>
                <Button variant="ghost" size="sm" onClick={() => onNavigate('dashboard')}>
                  Dashboard
                </Button>
                <Button size="sm" onClick={() => onNavigate('upload')}>
                  Analyze Resume
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => onNavigate('login')}>
                  Sign In
                </Button>
                <Button size="sm" onClick={() => onNavigate('register')}>
                  Get Started
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-slate-50/70 border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <Badge variant="emerald" className="mb-5">
                <Sparkles className="h-3.5 w-3.5" />
                AI Resume Intelligence Platform
              </Badge>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-slate-900 leading-[1.1]">
                Build a Resume That Gets Noticed.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                ResumeIQ analyzes your resume structure, extracts key skills, and measures alignment
                against target job descriptions—giving you clear, prioritized feedback to stand out
                to recruiters and ATS filters.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Button size="lg" onClick={() => onNavigate('dashboard')}>
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button variant="secondary" size="lg" onClick={() => onNavigate('upload')}>
                  <UploadCloud className="h-4 w-4 text-emerald-600" />
                  Analyze Resume
                </Button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  PDF &amp; DOCX support
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-emerald-600" />
                  Instant sample preview
                </span>
              </div>
            </div>

            {/* Clean Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white border border-slate-200/90 shadow-lg p-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                      Sample Report Preview
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      Staff Frontend Engineer
                    </p>
                  </div>
                  <Badge variant="emerald">Demo Data</Badge>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                    <p className="text-xs text-slate-500">Overall Score</p>
                    <p className="mt-1 font-display text-3xl font-bold text-slate-900">
                      88<span className="text-base font-medium text-slate-400">/100</span>
                    </p>
                  </div>
                  <div className="rounded-xl bg-emerald-50/70 p-4 border border-emerald-100">
                    <p className="text-xs text-emerald-700">Role Match</p>
                    <p className="mt-1 font-display text-3xl font-bold text-emerald-700">86%</p>
                  </div>
                </div>

                <div className="mt-5 space-y-2.5">
                  {[
                    { label: 'ATS Compatibility', value: 92 },
                    { label: 'Keyword Match', value: 86 },
                    { label: 'Impact & Metrics', value: 84 },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                        <span>{item.label}</span>
                        <span className="text-slate-900">{item.value}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-600"
                          style={{ width: `${item.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('results')}
                  className="mt-5 w-full rounded-xl bg-slate-900 text-white py-2.5 text-sm font-medium hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Explore Sample Results
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section id="features" className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
              Platform Capabilities
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Everything you need to sharpen your resume
            </h2>
            <p className="mt-3 text-slate-600">
              Focused, practical diagnostics designed to help candidates communicate impact clearly.
            </p>
          </div>

          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs transition-all duration-200 hover:shadow-md hover:border-emerald-200"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{feature.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 sm:py-20 bg-slate-50 border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
              How It Works
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              From draft to interview-ready in three steps
            </h2>
          </div>

          <div className="mt-12 grid md:grid-cols-3 gap-6">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-display text-sm font-bold text-slate-300">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits & CTA */}
      <section id="benefits" className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-slate-900 text-white p-8 sm:p-12 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                Built for clarity, speed, and measurable progress
              </h2>
              <ul className="mt-6 space-y-3">
                {BENEFITS.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3 text-sm sm:text-base text-slate-300">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <Button size="lg" className="w-full sm:w-auto lg:w-64" onClick={() => onNavigate('upload')}>
                Analyze Your Resume
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto lg:w-64"
                onClick={() => onNavigate('dashboard')}
              >
                Open Dashboard
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200/80 bg-slate-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandLogo onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} size="sm" />
          <p className="text-xs text-slate-500">
            © 2026 ResumeIQ. Stage 1 Frontend Foundation.
          </p>
        </div>
      </footer>
    </div>
  );
}
