import {
  UploadCloud,
  FileText,
  TrendingUp,
  Target,
  CheckCircle2,
  ArrowUpRight,
  Clock,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ScoreRing } from '../components/ui/ScoreRing';

export function DashboardPage({
  user,
  analyses,
  loading = false,
  error = '',
  onNavigate,
  onSelectAnalysis,
}) {
  const latestAnalysis = analyses[0] || null;
  const avgScore = analyses.length
    ? Math.round(analyses.reduce((sum, item) => sum + item.overallScore, 0) / analyses.length)
    : 0;
  const jdEntries = analyses.filter((item) => typeof item.jdMatchPercentage === 'number');
  const avgMatch = jdEntries.length
    ? Math.round(jdEntries.reduce((sum, item) => sum + item.jdMatchPercentage, 0) / jdEntries.length)
    : null;
  const uniqueSkillsCount = new Set(analyses.flatMap((a) => a.skillsDetected)).size;

  const stats = [
    {
      label: 'Total Analyses',
      value: analyses.length,
      helper: 'Saved to your account',
      icon: FileText,
    },
    {
      label: 'Average Score',
      value: analyses.length ? `${avgScore}/100` : '—',
      helper: 'Across saved resumes',
      icon: TrendingUp,
    },
    {
      label: 'Avg. Role Match',
      value: avgMatch !== null ? `${avgMatch}%` : '—',
      helper: 'Against target JDs',
      icon: Target,
    },
    {
      label: 'Skills Detected',
      value: uniqueSkillsCount,
      helper: 'Unique competencies',
      icon: CheckCircle2,
    },
  ];

  // Build real trend & skill frequency from the user's saved analyses
  const trendData = [...analyses]
    .slice(0, 6)
    .reverse()
    .map((item, idx) => ({
      label: item.dateLabel || `#${idx + 1}`,
      score: item.overallScore,
      match: item.jdMatchPercentage ?? undefined,
    }));

  const skillCounts = {};
  analyses.forEach((a) => {
    (a.skillsDetected || []).forEach((skill) => {
      skillCounts[skill] = (skillCounts[skill] || 0) + 1;
    });
  });
  const topSkills = Object.entries(skillCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({
      name,
      frequency: analyses.length ? Math.round((count / analyses.length) * 100) : 0,
    }));

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Action Banner */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Welcome back, {user.name.split(' ')[0]}
            </h2>
            <Badge variant="emerald">Authenticated</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Signed in as <span className="font-medium text-slate-700">{user.email}</span>. Upload a
            new resume or review your saved AI analysis reports.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <Button variant="secondary" onClick={() => onNavigate('history')}>
            View History
          </Button>
          <Button onClick={() => onNavigate('upload')}>
            <UploadCloud className="h-4 w-4" />
            Upload Resume
          </Button>
        </div>
      </div>

      {/* Loading / Error Banner */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 flex items-center gap-2.5"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 flex items-center gap-2.5">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
          <span>Syncing your workspace from Supabase...</span>
        </div>
      )}

      {/* Overview KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} hover padding="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                  <p className="mt-2 font-display text-2xl font-bold text-slate-900">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">{stat.helper}</p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Score Overview + Trend Chart */}
      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 flex flex-col justify-between">
          <CardHeader
            title="Resume Score Overview"
            subtitle={
              latestAnalysis
                ? `Latest: ${latestAnalysis.fileName}`
                : 'No analyses available yet'
            }
            action={<Badge variant="neutral">{latestAnalysis ? 'Saved' : 'Empty'}</Badge>}
          />

          {latestAnalysis ? (
            <div className="my-6 flex flex-col sm:flex-row items-center gap-6">
              <ScoreRing score={latestAnalysis.overallScore} size={136} />
              <div className="flex-1 space-y-3 w-full">
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <p className="text-xs text-slate-500">Target Role</p>
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {latestAnalysis.targetRole}
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50/70 p-3 border border-emerald-100">
                  <p className="text-xs text-emerald-700">Job Description Match</p>
                  <p className="text-sm font-semibold text-emerald-800">
                    {latestAnalysis.jdMatchPercentage != null
                      ? `${latestAnalysis.jdMatchPercentage}% alignment`
                      : 'No JD provided'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center text-sm text-slate-500">
              Upload a resume to preview your score overview.
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              {latestAnalysis ? `Analyzed ${latestAnalysis.dateLabel}` : 'Ready for upload'}
            </span>
            {latestAnalysis && (
              <Button
                variant="softEmerald"
                size="sm"
                onClick={() => onSelectAnalysis(latestAnalysis.id)}
              >
                Open Report
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader
            title="Score Progression"
            subtitle="Resume score & role match across your saved analyses"
          />
          {trendData.length > 0 ? (
            <div className="mt-5 h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart data={trendData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="emeraldFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[50, 100]}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  name="Resume Score"
                  stroke="#059669"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#emeraldFill)"
                />
                <Area
                  type="monotone"
                  dataKey="match"
                  name="JD Match %"
                  stroke="#94a3b8"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">
              Upload your first resume to see score trends here.
            </div>
          )}
        </Card>
      </div>

      {/* Recent Analysis History & Skills Overview */}
      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Recent Analysis History"
            subtitle="Click any entry to inspect the sample report"
            action={
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="text-xs font-medium text-emerald-600 hover:text-emerald-700 cursor-pointer"
              >
                View all
              </button>
            }
          />

          <div className="mt-4 divide-y divide-slate-100">
            {analyses.slice(0, 4).map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectAnalysis(item.id)}
                className="py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/80 -mx-2 px-2 rounded-xl transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{item.fileName}</p>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                      <span className="truncate">{item.targetRole}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 shrink-0">
                        <Clock className="h-3 w-3" />
                        {item.dateLabel}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Badge variant={item.overallScore >= 80 ? 'emerald' : 'amber'}>
                    {item.overallScore}/100
                  </Badge>
                </div>
              </div>
            ))}
            {analyses.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-500">
                No recent analyses. Upload a resume to get started.
              </p>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="Skills Overview"
            subtitle="Most frequently detected skills across your analyses"
          />
          {topSkills.length > 0 ? (
            <div className="mt-5 space-y-4">
              {topSkills.map((skill) => (
                <div key={skill.name}>
                  <div className="flex items-center justify-between text-xs font-medium mb-1.5">
                    <span className="text-slate-700">{skill.name}</span>
                    <span className="text-slate-500">{skill.frequency}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                      style={{ width: `${skill.frequency}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-slate-400">
              Skills detected from your resumes will appear here.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
