import {
  CheckCircle2,
  AlertTriangle,
  Info,
  FileText,
  UploadCloud,
  Sparkles,
  ArrowLeft,
  ShieldCheck,
  Briefcase,
  GraduationCap,
  FolderGit2,
  UserCheck,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from 'recharts';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ScoreRing } from '../components/ui/ScoreRing';
import { EmptyState } from '../components/ui/EmptyState';

export function ResultsPage({ analysis, saveWarning = '', onNavigate }) {
  if (!analysis) {
    return (
      <EmptyState
        icon={FileText}
        title="No analysis selected"
        description="Upload a resume or choose an entry from Analysis History to view analysis results."
        actionLabel="Upload Resume"
        onAction={() => onNavigate('upload')}
      />
    );
  }

  const priorityVariant = {
    High: 'rose',
    Medium: 'amber',
    Low: 'sky',
  };

  const showJobMatch = Boolean(
    analysis.hasJobDescription && (analysis.jobMatch || analysis.jdMatchPercentage != null)
  );

  return (
    <div className="space-y-6">
      {/* Non-blocking database save warning */}
      {saveWarning && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 flex items-start gap-2.5"
        >
          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <span>{saveWarning}</span>
        </div>
      )}

      {/* Disclaimer Banner: Demo vs Live Gemini Estimate */}
      {analysis.isDemo ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
            <div className="text-sm text-amber-900">
              <span className="font-semibold">Sample Demonstration Data:</span>{' '}
              <span>
                These scores, skills, and suggestions are placeholder demonstration results—upload
                a resume to run live Gemini AI analysis.
              </span>
            </div>
          </div>
          <Badge variant="amber" className="shrink-0 self-start sm:self-center">
            Demo Preview
          </Badge>
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
            <div className="text-sm text-emerald-950">
              <span className="font-semibold">Gemini AI Analysis ({analysis.model}):</span>{' '}
              <span>
                {analysis.disclaimer ||
                  'Scores are AI-generated estimates based on resume text and general best practices, not actual employer ATS results.'}
              </span>
            </div>
          </div>
          <Badge variant="emerald" className="shrink-0 self-start sm:self-center">
            AI Estimate
          </Badge>
        </div>
      )}

      {/* Report Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {analysis.fileName}
            </h2>
            <Badge variant="neutral">{analysis.fileType}</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Target Role: <span className="font-medium text-slate-700">{analysis.targetRole}</span>{' '}
            • {analysis.fileSize} • {analysis.dateLabel}
            {analysis.wordCount ? ` • ${analysis.wordCount.toLocaleString()} words` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button variant="secondary" size="sm" onClick={() => onNavigate('history')}>
            <ArrowLeft className="h-4 w-4" />
            History
          </Button>
          <Button size="sm" onClick={() => onNavigate('upload')}>
            <UploadCloud className="h-4 w-4" />
            New Upload
          </Button>
        </div>
      </div>

      {/* Executive Summary (Real AI Analysis) */}
      {analysis.summary && (
        <Card>
          <CardHeader
            title="Resume Summary"
            subtitle="AI-generated overview grounded in extracted resume text"
          />
          <p className="mt-3 text-sm text-slate-700 leading-relaxed">{analysis.summary}</p>
        </Card>
      )}

      {/* Top Summary Row: Overall Score + Optional JD Match + Category Charts */}
      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4 flex flex-col justify-between">
          <CardHeader
            title="Overall Resume Score"
            subtitle={analysis.isDemo ? 'Demonstration rating' : 'Estimated quality score'}
            action={
              <Badge variant={analysis.isDemo ? 'neutral' : 'emerald'}>
                {analysis.isDemo ? 'Sample' : 'Estimate'}
              </Badge>
            }
          />

          <div className="my-6 flex flex-col items-center text-center">
            <ScoreRing score={analysis.overallScore} size={148} strokeWidth={11} />
            <p className="mt-4 text-sm font-medium text-slate-700">
              {analysis.overallScore >= 85
                ? 'Strong ATS & recruiter readiness'
                : analysis.overallScore >= 70
                  ? 'Solid foundation with targeted improvements'
                  : 'Needs focused refinement'}
            </p>
          </div>

          {showJobMatch ? (
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-100 p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-emerald-700">Job Description Match</p>
                <p className="text-xs text-emerald-600/80 mt-0.5">
                  Estimated alignment with provided JD
                </p>
              </div>
              <span className="font-display text-2xl font-bold text-emerald-700">
                {analysis.jobMatch?.match_score ?? analysis.jdMatchPercentage}%
              </span>
            </div>
          ) : (
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-4">
              <p className="text-xs font-medium text-slate-600">Job Description Match</p>
              <p className="text-xs text-slate-400 mt-0.5">
                No job description was provided for this analysis.
              </p>
            </div>
          )}
        </Card>

        <Card className="lg:col-span-8">
          <CardHeader
            title="Category Breakdown"
            subtitle={
              analysis.isDemo
                ? 'Sample scores across core evaluation dimensions'
                : 'Estimated scores across core evaluation dimensions'
            }
          />
          <div className="mt-5 grid md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-7 h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                  data={analysis.categoryScores}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={145}
                    tick={{ fill: '#334155', fontSize: 11, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="score" name="Score" fill="#059669" radius={[0, 6, 6, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="md:col-span-5 h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={analysis.categoryScores}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="category" tick={{ fill: '#64748b', fontSize: 10 }} />
                  <Radar
                    name="Score"
                    dataKey="score"
                    stroke="#059669"
                    fill="#10b981"
                    fillOpacity={0.25}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>
      </div>

      {/* Job Match Details (Only rendered when a job description was provided) */}
      {showJobMatch && analysis.jobMatch && (
        <Card className="border-emerald-200/80">
          <CardHeader
            title="Job Description Match Breakdown"
            subtitle={`Alignment analysis for ${analysis.targetRole}`}
            action={<Badge variant="emerald">{analysis.jobMatch.match_score}% Match</Badge>}
          />

          <div className="mt-5 grid md:grid-cols-2 gap-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Matching Skills
              </p>
              <div className="flex flex-wrap gap-2">
                {analysis.jobMatch.matching_skills.length > 0 ? (
                  analysis.jobMatch.matching_skills.map((skill) => (
                    <Badge key={skill} variant="emerald">
                      {skill}
                    </Badge>
                  ))
                ) : (
                  <p className="text-xs text-slate-400">No direct skill matches identified.</p>
                )}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Missing JD Skills
              </p>
              <div className="flex flex-wrap gap-2">
                {analysis.jobMatch.missing_skills.length > 0 ? (
                  analysis.jobMatch.missing_skills.map((skill) => (
                    <Badge key={skill} variant="amber">
                      {skill}
                    </Badge>
                  ))
                ) : (
                  <p className="text-xs text-slate-400">No major skill gaps detected.</p>
                )}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Relevant Experience
              </p>
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                {analysis.jobMatch.relevant_experience.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Role-Specific Recommendations
              </p>
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                {analysis.jobMatch.role_specific_recommendations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      )}

      {/* Technical Skills, Soft Skills & Missing Skills */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Skills Detected"
            subtitle={`${analysis.skillsDetected.length} technical skills identified`}
            action={<Badge variant="emerald">Detected</Badge>}
          />
          <div className="mt-4 flex flex-wrap gap-2">
            {analysis.skillsDetected.length > 0 ? (
              analysis.skillsDetected.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-medium text-emerald-800"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  {skill}
                </span>
              ))
            ) : (
              <p className="text-sm text-slate-500">No technical skills explicitly listed.</p>
            )}
          </div>

          {analysis.softSkills && analysis.softSkills.length > 0 && (
            <div className="mt-5 pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                Soft Skills
              </p>
              <div className="flex flex-wrap gap-2">
                {analysis.softSkills.map((skill) => (
                  <Badge key={skill} variant="neutral">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Missing or Underrepresented Skills"
            subtitle={`Potential gaps for ${analysis.targetRole}`}
            action={<Badge variant="amber">Gaps</Badge>}
          />
          <div className="mt-4 flex flex-wrap gap-2">
            {analysis.missingSkills.length > 0 ? (
              analysis.missingSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-1.5 text-xs font-medium text-amber-800"
                >
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                  {skill}
                </span>
              ))
            ) : (
              <p className="text-sm text-slate-500">No missing skills flagged.</p>
            )}
          </div>

          {/* Contact Completeness & ATS Readability */}
          {(analysis.contactCompleteness || analysis.atsReadability) && (
            <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
              {analysis.contactCompleteness && (
                <div className="flex items-start gap-2.5 text-xs text-slate-600">
                  <UserCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-800">
                      Contact Info ({analysis.contactCompleteness.status}):
                    </span>{' '}
                    {analysis.contactCompleteness.notes}
                  </div>
                </div>
              )}
              {analysis.atsReadability && (
                <div className="flex items-start gap-2.5 text-xs text-slate-600">
                  <FileText className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-800">
                      ATS Readability ({analysis.atsReadability.score}/100):
                    </span>{' '}
                    {analysis.atsReadability.assessment}
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* Extracted Background Sections (Education, Work Experience, Projects) */}
      {(analysis.education || analysis.workExperience || analysis.projects) && (
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
              <Briefcase className="h-4 w-4 text-emerald-600" />
              <span>Work Experience</span>
            </div>
            {analysis.workExperience?.length > 0 ? (
              <ul className="mt-3 space-y-2 text-xs sm:text-sm text-slate-600 list-disc pl-4">
                {analysis.workExperience.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-slate-400">
                Not provided in the extracted resume text.
              </p>
            )}
          </Card>

          <Card>
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
              <GraduationCap className="h-4 w-4 text-emerald-600" />
              <span>Education</span>
            </div>
            {analysis.education?.length > 0 ? (
              <ul className="mt-3 space-y-2 text-xs sm:text-sm text-slate-600 list-disc pl-4">
                {analysis.education.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-slate-400">
                Not provided in the extracted resume text.
              </p>
            )}
          </Card>

          <Card>
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
              <FolderGit2 className="h-4 w-4 text-emerald-600" />
              <span>Projects</span>
            </div>
            {analysis.projects?.length > 0 ? (
              <ul className="mt-3 space-y-2 text-xs sm:text-sm text-slate-600 list-disc pl-4">
                {analysis.projects.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-slate-400">
                No dedicated projects section detected.
              </p>
            )}
          </Card>
        </div>
      )}

      {/* Strengths, Weaknesses & Improvement Suggestions */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Resume Strengths"
              subtitle="Key areas performing well"
            />
            <div className="mt-4 space-y-3">
              {analysis.strengths.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 flex items-start gap-3"
                >
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">{item.title}</h4>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {analysis.weaknesses && analysis.weaknesses.length > 0 && (
            <Card>
              <CardHeader
                title="Identified Weaknesses"
                subtitle="Areas where impact or clarity can be improved"
              />
              <div className="mt-4 space-y-3">
                {analysis.weaknesses.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl border border-amber-100 bg-amber-50/40 p-4 flex items-start gap-3"
                  >
                    <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900">{item.title}</h4>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Improvement Suggestions"
              subtitle="Prioritized actionable recommendations"
            />
            <div className="mt-4 space-y-3">
              {analysis.improvements.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200/80 bg-white p-4 flex items-start gap-3"
                >
                  <Sparkles className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h4 className="text-sm font-semibold text-slate-900">{item.title}</h4>
                      <Badge variant={priorityVariant[item.priority] || 'neutral'}>
                        {item.priority} Priority
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {analysis.missingInformationNotes && analysis.missingInformationNotes.length > 0 && (
            <Card>
              <CardHeader
                title="Missing Information Notes"
                subtitle="Sections or details not found in the resume (distinct from negative findings)"
              />
              <ul className="mt-3 space-y-2 text-sm text-slate-600 list-disc pl-5">
                {analysis.missingInformationNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
