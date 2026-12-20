import { useEffect, useState } from 'react';
import { CheckCircle2, Mail, MapPin, Briefcase, Bell, Shield, Save, AlertCircle, Loader2 } from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

export function ProfileSettingsPage({ user, onUpdateUser }) {
  const [formState, setFormState] = useState({
    name: user.name,
    email: user.email,
    role: user.role,
    targetRole: user.targetRole,
    location: user.location,
    experienceLevel: user.experienceLevel,
  });

  const [preferences, setPreferences] = useState({
    emailDigest: true,
    atsStrictMode: true,
    includeSkillSuggestions: true,
    autoSaveHistory: true,
  });

  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    setFormState({
      name: user.name,
      email: user.email,
      role: user.role,
      targetRole: user.targetRole,
      location: user.location,
      experienceLevel: user.experienceLevel,
    });
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (saving) return;

    if (!formState.name.trim()) {
      setSaveError('Full name cannot be empty.');
      return;
    }

    setSaveError('');
    setSavedBanner(false);
    setSaving(true);

    try {
      await onUpdateUser({
        ...user,
        ...formState,
      });
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const togglePreference = (key) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">Profile &amp; Settings</h2>
        <p className="mt-1 text-sm text-slate-500">
          Manage your account details, target role defaults, and workspace preferences.
        </p>
      </div>

      {savedBanner && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2.5">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>Profile updated and saved to your account.</span>
        </div>
      )}

      {saveError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 flex items-center gap-2.5"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {/* User Profile Overview Card */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white font-display text-xl font-bold shadow-xs">
              {user.avatarInitials}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-semibold text-slate-900">{user.name}</h3>
                <Badge variant="emerald">{user.plan}</Badge>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="h-3.5 w-3.5" />
                  {user.role}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {user.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" />
                  {user.email}
                </span>
              </div>
            </div>
          </div>
          <div className="text-xs text-slate-400 sm:text-right">
            <p>Member since</p>
            <p className="font-medium text-slate-600">{user.memberSince}</p>
          </div>
        </div>
      </Card>

      {/* Account Information Form */}
      <Card>
        <CardHeader
          title="Account Information"
          subtitle="Update your personal profile and default career target"
        />

        <form onSubmit={handleProfileSave} className="mt-6 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="full-name" className="block text-sm font-medium text-slate-700">
                Full Name
              </label>
              <input
                id="full-name"
                type="text"
                required
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label htmlFor="email-addr" className="block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <input
                id="email-addr"
                type="email"
                readOnly
                value={formState.email}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600 cursor-not-allowed"
              />
            </div>

            <div>
              <label htmlFor="current-role" className="block text-sm font-medium text-slate-700">
                Current Role
              </label>
              <input
                id="current-role"
                type="text"
                value={formState.role}
                onChange={(e) => setFormState({ ...formState, role: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label htmlFor="target-role-pref" className="block text-sm font-medium text-slate-700">
                Default Target Role
              </label>
              <input
                id="target-role-pref"
                type="text"
                value={formState.targetRole}
                onChange={(e) => setFormState({ ...formState, targetRole: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label htmlFor="location-input" className="block text-sm font-medium text-slate-700">
                Location
              </label>
              <input
                id="location-input"
                type="text"
                value={formState.location}
                onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label htmlFor="exp-level" className="block text-sm font-medium text-slate-700">
                Experience Level
              </label>
              <select
                id="exp-level"
                value={formState.experienceLevel}
                onChange={(e) => setFormState({ ...formState, experienceLevel: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="Entry Level (0–2 years)">Entry Level (0–2 years)</option>
                <option value="Mid-Level (3–5 years)">Mid-Level (3–5 years)</option>
                <option value="Senior (6+ years)">Senior (6+ years)</option>
                <option value="Staff / Principal (9+ years)">Staff / Principal (9+ years)</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>

      {/* Settings & Preferences */}
      <Card>
        <CardHeader
          title="Analysis &amp; Notification Settings"
          subtitle="Configure how ResumeIQ evaluates drafts and notifies you"
        />

        <div className="mt-5 divide-y divide-slate-100">
          {[
            {
              key: 'atsStrictMode',
              icon: Shield,
              title: 'Strict ATS Formatting Checks',
              description: 'Flag multi-column layouts, tables, and non-standard section headers.',
            },
            {
              key: 'includeSkillSuggestions',
              icon: Briefcase,
              title: 'Role Skill Gap Recommendations',
              description: 'Highlight missing skills compared against your default target role.',
            },
            {
              key: 'autoSaveHistory',
              icon: Save,
              title: 'Auto-save Analyses to History',
              description: 'Keep every uploaded draft and score breakdown in your workspace.',
            },
            {
              key: 'emailDigest',
              icon: Bell,
              title: 'Weekly Progress Summary',
              description: 'Receive a summary of score trends and improvement milestones.',
            },
          ].map((setting) => {
            const Icon = setting.icon;
            const enabled = preferences[setting.key];
            return (
              <div key={setting.key} className="py-4 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 mt-0.5">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">{setting.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{setting.description}</p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => togglePreference(setting.key)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${
                    enabled ? 'bg-emerald-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-200 ${
                      enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
