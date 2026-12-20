import { useRef, useState } from 'react';
import {
  UploadCloud,
  FileText,
  X,
  RefreshCw,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { analyzeResume, uploadResume } from '../services/resumeApi';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_EXTENSIONS = ['.pdf', '.docx'];
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function UploadPage({ onAnalyzeComplete, onNavigate }) {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [targetRole, setTargetRole] = useState('Staff Frontend Engineer');
  const [jobDescription, setJobDescription] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const [loadingStep, setLoadingStep] = useState(''); // '' | 'extracting' | 'analyzing'
  const [extractionResult, setExtractionResult] = useState(null);
  const [analysisSuccess, setAnalysisSuccess] = useState(false);

  const isProcessing = Boolean(loadingStep);

  const validateFile = (file) => {
    if (!file) return 'No file selected.';
    const lowerName = file.name.toLowerCase();
    const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    const hasValidMime = !file.type || ALLOWED_MIME_TYPES.includes(file.type);

    if (!hasValidExt || !hasValidMime) {
      return 'Unsupported file format. Please upload a PDF (.pdf) or Word (.docx) document.';
    }
    if (file.size === 0) {
      return 'The selected file is empty (0 bytes). Please choose a valid resume.';
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return `File size (${formatFileSize(file.size)}) exceeds the 5 MB limit.`;
    }
    return '';
  };

  const handleFileSelection = (file) => {
    if (!file) return;
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      setSelectedFile(null);
      setExtractionResult(null);
      setAnalysisSuccess(false);
      return;
    }
    setError('');
    setExtractionResult(null);
    setAnalysisSuccess(false);
    setSelectedFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const droppedFile = e.dataTransfer?.files?.[0];
    handleFileSelection(droppedFile);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setError('');
    setExtractionResult(null);
    setAnalysisSuccess(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFillSampleJD = () => {
    setJobDescription(
      'We are looking for a Staff Frontend Engineer with deep expertise in React, TypeScript, modern CSS (Tailwind), design systems, web performance optimization, and automated testing (Playwright/Vitest). Experience mentoring engineers and partnering with product/design is a plus.'
    );
  };

  const handleAnalyze = async () => {
    if (isProcessing) return;

    if (!selectedFile) {
      setError('Please upload a PDF or DOCX resume before starting analysis.');
      return;
    }

    setError('');
    setAnalysisSuccess(false);

    let currentExtraction = extractionResult;

    try {
      // Avoid unnecessary file re-uploads if text was already extracted for this file
      if (!currentExtraction) {
        setLoadingStep('extracting');
        const uploadResponse = await uploadResume(selectedFile);
        currentExtraction = {
          ...uploadResponse,
          fileSize: formatFileSize(selectedFile.size),
          extractedAt: new Date().toLocaleString(),
        };
        setExtractionResult(currentExtraction);
      }

      setLoadingStep('analyzing');
      const aiResponse = await analyzeResume({
        extracted_text: currentExtraction.extracted_text,
        target_role: targetRole.trim() || undefined,
        job_description: jobDescription.trim() || undefined,
      });

      setAnalysisSuccess(true);
      onAnalyzeComplete({
        extraction: currentExtraction,
        aiResponse,
        targetRole: targetRole.trim() || 'Target Role',
        jobDescription: jobDescription.trim(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze resume.');
    } finally {
      setLoadingStep('');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h2 className="font-display text-2xl font-bold text-slate-900">Upload Resume</h2>
          <Badge variant="emerald">Gemini AI Analysis</Badge>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Upload your resume in PDF or DOCX format to extract its text and run structured AI
          analysis.
        </p>
      </div>

      <Card>
        {/* Hidden input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          onChange={(e) => handleFileSelection(e.target.files?.[0])}
        />

        {/* Drag and Drop Area */}
        {!selectedFile ? (
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-150 cursor-pointer ${
              isDragging
                ? 'border-emerald-500 bg-emerald-50/70'
                : 'border-slate-200 bg-slate-50/60 hover:border-emerald-400 hover:bg-emerald-50/30'
            }`}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white border border-slate-200/80 shadow-2xs text-emerald-600">
              <UploadCloud className="h-7 w-7" />
            </div>
            <p className="mt-4 text-base font-semibold text-slate-900">
              Drag and drop your resume here
            </p>
            <p className="mt-1 text-sm text-slate-500">
              or{' '}
              <span className="text-emerald-600 font-medium underline underline-offset-2">
                browse files
              </span>{' '}
              from your computer
            </p>
            <p className="mt-3 text-xs text-slate-400">
              Supports PDF and DOCX • Max file size 5 MB
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {selectedFile.name}
                  </p>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {formatFileSize(selectedFile.size)} •{' '}
                  {extractionResult ? 'Text extracted & cached' : 'Ready for extraction & AI analysis'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Replace
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRemoveFile}
                disabled={isProcessing}
                className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
              >
                <X className="h-3.5 w-3.5" />
                Remove
              </Button>
            </div>
          </div>
        )}

        {/* Validation / Backend / AI Error */}
        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Success Banner */}
        {analysisSuccess && (
          <div
            role="status"
            className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>AI resume analysis completed successfully.</span>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('results')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 shrink-0 cursor-pointer"
              >
                View Results
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Target Role & Optional Job Description */}
        <div className="mt-6 space-y-5">
          <div>
            <label htmlFor="target-role" className="block text-sm font-medium text-slate-700">
              Target Role Title <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              id="target-role"
              type="text"
              value={targetRole}
              disabled={isProcessing}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g., Senior Frontend Engineer"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:bg-slate-50"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="job-description" className="block text-sm font-medium text-slate-700">
                Job Description <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <button
                type="button"
                disabled={isProcessing}
                onClick={handleFillSampleJD}
                className="text-xs font-medium text-emerald-600 hover:text-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                Insert sample JD
              </button>
            </div>
            <textarea
              id="job-description"
              rows={5}
              value={jobDescription}
              disabled={isProcessing}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here to receive job match scoring and role-specific recommendations..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 resize-y disabled:bg-slate-50"
            />
            <div className="mt-1.5 flex items-center justify-between text-xs text-slate-400">
              <span>Job matching is included only when a job description is provided</span>
              <span>{jobDescription.length} characters</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Sparkles className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>
              Extracts text and runs structured Gemini AI evaluation on the server.
            </span>
          </div>

          <Button
            size="lg"
            onClick={handleAnalyze}
            disabled={isProcessing}
            className="w-full sm:w-auto shrink-0"
          >
            {loadingStep === 'extracting' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Extracting Text...
              </>
            ) : loadingStep === 'analyzing' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing with Gemini AI...
              </>
            ) : (
              <>Analyze Resume</>
            )}
          </Button>
        </div>
      </Card>

      {/* Actual Backend Extraction Results Preview */}
      {extractionResult && (
        <Card>
          <CardHeader
            title="Extracted Resume Content"
            subtitle="Live response from POST /api/resume/upload"
            action={<Badge variant="emerald">Live Extraction</Badge>}
          />

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
              <p className="text-xs text-slate-500">Filename</p>
              <p
                className="mt-1 text-sm font-semibold text-slate-900 truncate"
                title={extractionResult.filename}
              >
                {extractionResult.filename}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
              <p className="text-xs text-slate-500">File Type</p>
              <p className="mt-1 text-sm font-semibold text-slate-900 uppercase">
                {extractionResult.file_type}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-100 p-3.5">
              <p className="text-xs text-emerald-700">Word Count</p>
              <p className="mt-1 font-display text-xl font-bold text-emerald-800">
                {extractionResult.word_count.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-100 p-3.5">
              <p className="text-xs text-emerald-700">Character Count</p>
              <p className="mt-1 font-display text-xl font-bold text-emerald-800">
                {extractionResult.character_count.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Extracted Text Preview
              </p>
              <span className="text-xs text-slate-400">Normalized plain text</span>
            </div>
            <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:text-sm text-slate-800 font-sans leading-relaxed">
              {extractionResult.extracted_text}
            </pre>
          </div>
        </Card>
      )}
    </div>
  );
}
