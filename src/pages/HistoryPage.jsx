import { useMemo, useState } from 'react';
import {
  Search,
  Filter,
  Eye,
  Trash2,
  FileText,
  UploadCloud,
  Calendar,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { EmptyState } from '../components/ui/EmptyState';

export function HistoryPage({
  analyses,
  loading = false,
  error = '',
  onRetry,
  onViewAnalysis,
  onDeleteAnalysis,
  onNavigate,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [scoreFilter, setScoreFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const filteredAnalyses = useMemo(() => {
    return analyses.filter((item) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.fileName.toLowerCase().includes(q) ||
        item.targetRole.toLowerCase().includes(q) ||
        item.skillsDetected.some((s) => s.toLowerCase().includes(q));

      const matchesScore =
        scoreFilter === 'all' ||
        (scoreFilter === 'high' && item.overallScore >= 80) ||
        (scoreFilter === 'medium' && item.overallScore >= 65 && item.overallScore < 80) ||
        (scoreFilter === 'low' && item.overallScore < 65);

      const matchesType =
        typeFilter === 'all' || item.fileType.toLowerCase() === typeFilter.toLowerCase();

      return matchesSearch && matchesScore && matchesType;
    });
  }, [analyses, searchQuery, scoreFilter, typeFilter]);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleteError('');
    try {
      await onDeleteAnalysis(pendingDelete.id);
      setPendingDelete(null);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete analysis.');
      setPendingDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-2xl font-bold text-slate-900">Analysis History</h2>
            <Badge variant="neutral">{analyses.length} records</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Search, filter, inspect, or remove stored demonstration resume analyses.
          </p>
        </div>

        <Button onClick={() => onNavigate('upload')}>
          <UploadCloud className="h-4 w-4" />
          Upload Resume
        </Button>
      </div>

      {/* Search & Filter Controls */}
      <Card padding="p-4">
        <div className="grid sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by filename, target role, or skill..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="sm:col-span-3 relative">
            <Filter className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={scoreFilter}
              onChange={(e) => setScoreFilter(e.target.value)}
              aria-label="Filter by score"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3 py-2 text-sm text-slate-700 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="all">All Scores</option>
              <option value="high">Strong (80+)</option>
              <option value="medium">Moderate (65–79)</option>
              <option value="low">Needs Work (&lt;65)</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by file type"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2 text-sm text-slate-700 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="all">All Formats</option>
              <option value="pdf">PDF Only</option>
              <option value="docx">DOCX Only</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Error Banner */}
      {(error || deleteError) && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{deleteError || error}</span>
          </div>
          {error && onRetry && (
            <Button variant="secondary" size="sm" onClick={onRetry}>
              Retry
            </Button>
          )}
        </div>
      )}

      {/* Results List */}
      {loading ? (
        <Card className="py-14 flex items-center justify-center">
          <div className="flex items-center gap-2.5 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
            <span>Loading your saved analyses...</span>
          </div>
        </Card>
      ) : analyses.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No resume analyses yet"
          description="Your analysis history is currently empty. Upload a PDF or DOCX resume to preview a sample report."
          actionLabel="Upload Resume"
          onAction={() => onNavigate('upload')}
        />
      ) : filteredAnalyses.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching analyses found"
          description="Try adjusting your search query or clearing the active score and format filters."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearchQuery('');
            setScoreFilter('all');
            setTypeFilter('all');
          }}
        />
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Resume</th>
                  <th className="py-3.5 px-4">Target Role</th>
                  <th className="py-3.5 px-4">Score</th>
                  <th className="py-3.5 px-4">JD Match</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredAnalyses.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900 truncate max-w-[240px]">
                            {item.fileName}
                          </p>
                          <p className="text-xs text-slate-400">
                            {item.fileType} • {item.fileSize}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-slate-700">{item.targetRole}</td>
                    <td className="py-4 px-4">
                      <Badge variant={item.overallScore >= 80 ? 'emerald' : 'amber'}>
                        {item.overallScore}/100
                      </Badge>
                    </td>
                    <td className="py-4 px-4 font-medium text-slate-700">
                      {item.jdMatchPercentage != null ? `${item.jdMatchPercentage}%` : '—'}
                    </td>
                    <td className="py-4 px-4 text-slate-500 whitespace-nowrap">
                      {item.dateLabel}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          variant="softEmerald"
                          size="sm"
                          onClick={() => onViewAnalysis(item.id)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setPendingDelete(item)}
                          className="text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          aria-label={`Delete ${item.fileName}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden divide-y divide-slate-100">
            {filteredAnalyses.map((item) => (
              <div key={item.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{item.fileName}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{item.targetRole}</p>
                  </div>
                  <Badge variant={item.overallScore >= 80 ? 'emerald' : 'amber'}>
                    {item.overallScore}/100
                  </Badge>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {item.dateLabel}
                  </span>
                  <span>
                    JD Match:{' '}
                    {item.jdMatchPercentage != null ? `${item.jdMatchPercentage}%` : '—'}
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Button
                    variant="softEmerald"
                    size="sm"
                    className="flex-1"
                    onClick={() => onViewAnalysis(item.id)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Analysis
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPendingDelete(item)}
                    className="text-rose-600 hover:bg-rose-50 hover:border-rose-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(pendingDelete)}
        title="Delete analysis record?"
        description={
          pendingDelete
            ? `Are you sure you want to remove "${pendingDelete.fileName}" from your history? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Analysis"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
