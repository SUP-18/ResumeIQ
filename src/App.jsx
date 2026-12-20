import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AppShell } from './components/layout/AppShell';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { UploadPage } from './pages/UploadPage';
import { ResultsPage } from './pages/ResultsPage';
import { HistoryPage } from './pages/HistoryPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { isSupabaseConfigured, supabase } from './lib/supabaseClient';
import {
  deleteResumeAnalysis,
  fetchResumeAnalyses,
  fetchUserProfile,
  saveResumeAnalysis,
  signOutUser,
  updateUserProfile,
} from './services/supabaseService';

const PROTECTED_PAGES = new Set(['dashboard', 'upload', 'results', 'history', 'settings']);
const AUTH_PAGES = new Set(['login', 'register', 'reset']);

function buildInitials(name, email) {
  const source = (name || '').trim() || (email || '').split('@')[0] || 'U';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function parseRecoveryStateFromUrl() {
  const hash = window.location.hash.startsWith('#')
    ? window.location.hash.slice(1)
    : window.location.hash;
  const hashParams = new URLSearchParams(hash);
  const queryParams = new URLSearchParams(window.location.search);

  const type = hashParams.get('type') || queryParams.get('type') || '';
  const error = hashParams.get('error') || queryParams.get('error') || '';
  const errorCode = hashParams.get('error_code') || queryParams.get('error_code') || '';
  const errorDescription =
    hashParams.get('error_description') || queryParams.get('error_description') || '';

  const isRecoveryUrl = type === 'recovery' || window.location.pathname === '/reset-password';

  let recoveryError = '';
  if (error || errorCode) {
    const desc = errorDescription.replace(/\+/g, ' ');
    if (errorCode === 'otp_expired' || /expired/i.test(desc)) {
      recoveryError =
        'This password reset link has expired. Please request a new reset email.';
    } else if (errorCode === 'access_denied' || /invalid/i.test(desc)) {
      recoveryError =
        'This password reset link is invalid or has already been used. Please request a new reset email.';
    } else {
      recoveryError =
        desc || 'This password reset link could not be verified. Please request a new reset email.';
    }
  }

  return {
    isRecoveryUrl,
    hasUrlError: Boolean(error || errorCode),
    recoveryError,
  };
}

function clearAuthParamsFromUrl() {
  if (window.location.hash || window.location.search || window.location.pathname === '/reset-password') {
    window.history.replaceState({}, document.title, '/');
  }
}

export function App() {
  const initialRecovery = parseRecoveryStateFromUrl();

  const [currentPage, setCurrentPage] = useState(() =>
    initialRecovery.isRecoveryUrl || initialRecovery.hasUrlError ? 'reset-password' : 'landing'
  );
  const [session, setSession] = useState(null);
  const [authInitializing, setAuthInitializing] = useState(isSupabaseConfigured);
  const [authNotice, setAuthNotice] = useState('');
  const [authSuccessNotice, setAuthSuccessNotice] = useState('');
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(initialRecovery.isRecoveryUrl);
  const [recoveryError, setRecoveryError] = useState(initialRecovery.recoveryError);

  const isPasswordRecoveryRef = useRef(initialRecovery.isRecoveryUrl);
  const hasRecoveryErrorRef = useRef(initialRecovery.hasUrlError);

  const [userProfile, setUserProfile] = useState({
    id: '',
    name: 'ResumeIQ User',
    email: '',
    role: 'Job Seeker',
    targetRole: 'Software Engineer',
    location: '',
    experienceLevel: 'Mid-Level (3–5 years)',
    plan: 'Authenticated Workspace',
    avatarInitials: 'RQ',
    memberSince: '',
  });

  const [analyses, setAnalyses] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const [selectedAnalysisId, setSelectedAnalysisId] = useState(null);
  const [saveWarning, setSaveWarning] = useState('');

  const selectedAnalysis =
    analyses.find((item) => item.id === selectedAnalysisId) || analyses[0] || null;

  const loadAuthenticatedUserData = useCallback(async (activeSession) => {
    const authUser = activeSession?.user;
    if (!authUser) return;

    const metaName = authUser.user_metadata?.full_name || '';
    const email = authUser.email || '';

    setHistoryLoading(true);
    setHistoryError('');

    try {
      const [profileRow, historyRows] = await Promise.all([
        fetchUserProfile(authUser.id, email, metaName),
        fetchResumeAnalyses(authUser.id),
      ]);

      const resolvedName = profileRow?.full_name || metaName || email.split('@')[0] || 'User';
      const resolvedEmail = profileRow?.email || email;

      setUserProfile((prev) => ({
        ...prev,
        id: authUser.id,
        name: resolvedName,
        email: resolvedEmail,
        avatarInitials: buildInitials(resolvedName, resolvedEmail),
        memberSince: profileRow?.created_at
          ? new Date(profileRow.created_at).toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })
          : 'Recently joined',
      }));

      setAnalyses(historyRows);
      setSelectedAnalysisId((prevId) => {
        if (prevId && historyRows.some((r) => r.id === prevId)) return prevId;
        return historyRows[0]?.id || null;
      });
    } catch (err) {
      setHistoryError(
        err instanceof Error ? err.message : 'Unable to load your saved analyses.'
      );
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthInitializing(false);
      return;
    }

    let mounted = true;

    const { data: subscription } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;

      if (event === 'PASSWORD_RECOVERY') {
        isPasswordRecoveryRef.current = true;
        hasRecoveryErrorRef.current = false;
        setIsPasswordRecovery(true);
        setRecoveryError('');
        setSession(nextSession);
        setAuthNotice('');
        setAuthSuccessNotice('');
        setCurrentPage('reset-password');
        clearAuthParamsFromUrl();
        setAuthInitializing(false);
        return;
      }

      setSession(nextSession);

      if (nextSession) {
        // Stay on Reset Password page during an active recovery flow
        if (isPasswordRecoveryRef.current) {
          setCurrentPage('reset-password');
          return;
        }
        setAuthNotice('');
        loadAuthenticatedUserData(nextSession);
        setCurrentPage((prev) => (AUTH_PAGES.has(prev) ? 'dashboard' : prev));
      } else {
        setAnalyses([]);
        setSelectedAnalysisId(null);
        setSaveWarning('');
        if (event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED') {
          setCurrentPage((prev) => {
            if (PROTECTED_PAGES.has(prev)) {
              setAuthNotice('Your session has ended. Please sign in to continue.');
              return 'login';
            }
            return prev;
          });
        }
      }
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return;

        if (hasRecoveryErrorRef.current) {
          setCurrentPage('reset-password');
          clearAuthParamsFromUrl();
          return;
        }

        if (error) {
          if (isPasswordRecoveryRef.current) {
            setRecoveryError(
              'This password reset link is invalid or has expired. Please request a new reset email.'
            );
            setCurrentPage('reset-password');
          } else {
            setAuthNotice('Your previous session expired. Please sign in again.');
          }
          setSession(null);
        } else {
          setSession(data.session);
          if (isPasswordRecoveryRef.current) {
            setCurrentPage('reset-password');
            if (data.session) {
              clearAuthParamsFromUrl();
            }
          } else if (data.session) {
            loadAuthenticatedUserData(data.session);
          }
        }
      })
      .finally(() => {
        if (mounted) setAuthInitializing(false);
      });

    return () => {
      mounted = false;
      subscription?.subscription?.unsubscribe();
    };
  }, [loadAuthenticatedUserData]);

  const handleNavigate = (page) => {
    if (page === 'reset-password') {
      setCurrentPage('reset-password');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Clear recovery mode if user explicitly navigates away from reset-password
    if (isPasswordRecoveryRef.current && page !== 'reset-password') {
      isPasswordRecoveryRef.current = false;
      setIsPasswordRecovery(false);
    }

    if (PROTECTED_PAGES.has(page) && !session) {
      setAuthNotice('Please sign in to access your ResumeIQ workspace.');
      setAuthSuccessNotice('');
      setCurrentPage('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (AUTH_PAGES.has(page) && session) {
      setCurrentPage('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setAuthNotice('');
    setAuthSuccessNotice('');
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePasswordResetSuccess = async () => {
    isPasswordRecoveryRef.current = false;
    hasRecoveryErrorRef.current = false;
    setIsPasswordRecovery(false);
    setRecoveryError('');
    try {
      await signOutUser();
    } catch {
      // Clear local state regardless of network result
    }
    setSession(null);
    setAnalyses([]);
    setSelectedAnalysisId(null);
    setAuthNotice('');
    setAuthSuccessNotice(
      'Your password has been updated. Please sign in with your new password.'
    );
    clearAuthParamsFromUrl();
    setCurrentPage('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRequestNewReset = async () => {
    isPasswordRecoveryRef.current = false;
    hasRecoveryErrorRef.current = false;
    setIsPasswordRecovery(false);
    setRecoveryError('');
    if (session) {
      try {
        await signOutUser();
      } catch {
        // Ignore sign-out errors while redirecting to reset request
      }
      setSession(null);
    }
    clearAuthParamsFromUrl();
    setAuthNotice('');
    setAuthSuccessNotice('');
    setCurrentPage('reset');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    isPasswordRecoveryRef.current = false;
    setIsPasswordRecovery(false);
    try {
      await signOutUser();
    } catch {
      // Clear local session state even if network signOut fails
    }
    setSession(null);
    setAnalyses([]);
    setSelectedAnalysisId(null);
    setSaveWarning('');
    setAuthNotice('');
    setAuthSuccessNotice('');
    setCurrentPage('login');
  };

  const handleSelectAnalysis = (id) => {
    setSelectedAnalysisId(id);
    setSaveWarning('');
    handleNavigate('results');
  };

  const handleDeleteAnalysis = async (id) => {
    if (!session?.user?.id) return;
    await deleteResumeAnalysis(session.user.id, id);
    setAnalyses((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (selectedAnalysisId === id) {
        setSelectedAnalysisId(next[0]?.id || null);
      }
      return next;
    });
  };

  const handleUpdateProfile = async (updatedFields) => {
    if (!session?.user?.id) return;
    const saved = await updateUserProfile(session.user.id, {
      fullName: updatedFields.name,
    });
    const resolvedName = saved.full_name || updatedFields.name;
    setUserProfile((prev) => ({
      ...prev,
      ...updatedFields,
      name: resolvedName,
      avatarInitials: buildInitials(resolvedName, prev.email),
    }));
  };

  const handleAnalyzeComplete = async ({ extraction, aiResponse, targetRole, jobDescription }) => {
    const ai = aiResponse.analysis;
    const localEntry = {
      id: `local-${Date.now()}`,
      fileName: extraction.filename,
      fileSize: extraction.fileSize,
      fileType: extraction.file_type.toUpperCase(),
      targetRole: aiResponse.target_role || targetRole || 'General Review',
      analyzedAt: new Date().toISOString(),
      dateLabel: 'Just now',
      overallScore: ai.overall_score,
      jdMatchPercentage: ai.job_match ? ai.job_match.match_score : null,
      status: 'Completed',
      isDemo: false,
      savedToDb: false,
      model: aiResponse.model,
      disclaimer: aiResponse.disclaimer,
      hasJobDescription: aiResponse.has_job_description,
      jobDescriptionExcerpt: jobDescription || '',
      summary: ai.summary,
      contactCompleteness: ai.contact_completeness,
      skillsDetected: ai.technical_skills,
      softSkills: ai.soft_skills,
      education: ai.education,
      workExperience: ai.work_experience,
      projects: ai.projects,
      missingSkills: ai.missing_or_underrepresented_skills,
      categoryScores: ai.category_scores,
      strengths: ai.strengths,
      weaknesses: ai.weaknesses,
      atsReadability: ai.ats_readability,
      improvements: ai.improvement_suggestions,
      missingInformationNotes: ai.missing_information_notes,
      jobMatch: ai.job_match,
      wordCount: extraction.word_count,
      characterCount: extraction.character_count,
    };

    setSaveWarning('');
    setAnalyses((prev) => [localEntry, ...prev]);
    setSelectedAnalysisId(localEntry.id);
    handleNavigate('results');

    if (session?.user?.id) {
      try {
        const savedRecord = await saveResumeAnalysis(session.user.id, {
          extraction,
          aiResponse,
          targetRole,
          jobDescription,
        });
        setAnalyses((prev) =>
          prev.map((item) => (item.id === localEntry.id ? savedRecord : item))
        );
        setSelectedAnalysisId(savedRecord.id);
      } catch (err) {
        setSaveWarning(
          err instanceof Error
            ? `Analysis displayed, but saving to your account failed: ${err.message}`
            : 'Analysis displayed, but saving to your account failed.'
        );
      }
    }
  };

  if (authInitializing) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
          <span>Restoring your ResumeIQ session...</span>
        </div>
      </div>
    );
  }

  if (currentPage === 'reset-password' || isPasswordRecovery) {
    return (
      <ResetPasswordPage
        recoveryError={recoveryError}
        hasRecoverySession={Boolean(session)}
        onSuccess={handlePasswordResetSuccess}
        onRequestNewReset={handleRequestNewReset}
        onNavigate={handleNavigate}
      />
    );
  }

  if (currentPage === 'landing') {
    return <LandingPage onNavigate={handleNavigate} isAuthenticated={Boolean(session)} />;
  }

  if (AUTH_PAGES.has(currentPage)) {
    if (session) {
      return (
        <AppShell
          currentPage="dashboard"
          onNavigate={handleNavigate}
          onLogout={handleLogout}
          user={userProfile}
        >
          <DashboardPage
            user={userProfile}
            analyses={analyses}
            loading={historyLoading}
            error={historyError}
            onNavigate={handleNavigate}
            onSelectAnalysis={handleSelectAnalysis}
          />
        </AppShell>
      );
    }
    return (
      <AuthPage
        initialMode={currentPage}
        notice={authNotice}
        successNotice={authSuccessNotice}
        onNavigate={handleNavigate}
        onAuthSuccess={(newSession) => {
          setSession(newSession);
          setAuthNotice('');
          setAuthSuccessNotice('');
          setCurrentPage('dashboard');
        }}
      />
    );
  }

  if (!session) {
    return (
      <AuthPage
        initialMode="login"
        notice={authNotice || 'Please sign in to access your ResumeIQ workspace.'}
        successNotice={authSuccessNotice}
        onNavigate={handleNavigate}
        onAuthSuccess={(newSession) => {
          setSession(newSession);
          setAuthNotice('');
          setAuthSuccessNotice('');
          setCurrentPage('dashboard');
        }}
      />
    );
  }

  return (
    <AppShell
      currentPage={currentPage}
      onNavigate={handleNavigate}
      onLogout={handleLogout}
      user={userProfile}
    >
      {currentPage === 'dashboard' && (
        <DashboardPage
          user={userProfile}
          analyses={analyses}
          loading={historyLoading}
          error={historyError}
          onNavigate={handleNavigate}
          onSelectAnalysis={handleSelectAnalysis}
        />
      )}

      {currentPage === 'upload' && (
        <UploadPage
          onAnalyzeComplete={handleAnalyzeComplete}
          onNavigate={handleNavigate}
        />
      )}

      {currentPage === 'results' && (
        <ResultsPage
          analysis={selectedAnalysis}
          saveWarning={saveWarning}
          onNavigate={handleNavigate}
        />
      )}

      {currentPage === 'history' && (
        <HistoryPage
          analyses={analyses}
          loading={historyLoading}
          error={historyError}
          onRetry={() => loadAuthenticatedUserData(session)}
          onViewAnalysis={handleSelectAnalysis}
          onDeleteAnalysis={handleDeleteAnalysis}
          onNavigate={handleNavigate}
        />
      )}

      {currentPage === 'settings' && (
        <ProfileSettingsPage user={userProfile} onUpdateUser={handleUpdateProfile} />
      )}
    </AppShell>
  );
}

export default App;
