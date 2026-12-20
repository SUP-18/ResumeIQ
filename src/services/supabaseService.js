import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

function assertSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.'
    );
  }
  return supabase;
}

export function formatAnalysisDate(isoString) {
  if (!isoString) return 'Just now';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function mapDbRowToAnalysis(row) {
  const ai = row.analysis_result || {};
  const fileName = row.resume_filename || 'Resume';
  const ext = fileName.split('.').pop()?.toUpperCase();
  const fileType = ext === 'PDF' || ext === 'DOCX' ? ext : 'FILE';

  return {
    id: row.id,
    fileName,
    fileSize: row.analysis_result?._meta?.fileSize || 'Saved',
    fileType,
    targetRole: row.target_role || 'General Review',
    analyzedAt: row.created_at,
    dateLabel: formatAnalysisDate(row.created_at),
    overallScore: row.overall_score ?? ai.overall_score ?? 0,
    jdMatchPercentage:
      row.job_match_score ?? (ai.job_match ? ai.job_match.match_score : null),
    status: 'Completed',
    isDemo: false,
    savedToDb: true,
    model: ai._meta?.model || 'Gemini AI',
    disclaimer:
      ai._meta?.disclaimer ||
      'Scores are AI-generated estimates based on resume text and general best practices, not actual employer ATS results.',
    hasJobDescription: Boolean(row.job_description || ai.job_match),
    jobDescriptionExcerpt: row.job_description || '',
    summary: row.resume_summary || ai.summary || '',
    contactCompleteness: ai.contact_completeness || null,
    skillsDetected: ai.technical_skills || [],
    softSkills: ai.soft_skills || [],
    education: ai.education || [],
    workExperience: ai.work_experience || [],
    projects: ai.projects || [],
    missingSkills: ai.missing_or_underrepresented_skills || [],
    categoryScores: ai.category_scores || [],
    strengths: ai.strengths || [],
    weaknesses: ai.weaknesses || [],
    atsReadability: ai.ats_readability || null,
    improvements: ai.improvement_suggestions || [],
    missingInformationNotes: ai.missing_information_notes || [],
    jobMatch: ai.job_match || null,
    wordCount: ai._meta?.wordCount || null,
    characterCount: ai._meta?.characterCount || null,
  };
}

export async function signUpWithEmail({ email, password, fullName }) {
  const client = assertSupabase();
  const { data, error } = await client.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
      },
    },
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function signInWithEmail({ email, password }) {
  const client = assertSupabase();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function signOutUser() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

export async function sendPasswordResetEmail(email) {
  const client = assertSupabase();
  const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: window.location.origin,
  });
  if (error) throw new Error(error.message);
}

export async function updateUserPassword(newPassword) {
  const client = assertSupabase();
  const { data, error } = await client.auth.updateUser({
    password: newPassword,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function fetchUserProfile(userId, fallbackEmail = '', fallbackName = '') {
  const client = assertSupabase();
  const { data, error } = await client
    .from('profiles')
    .select('id, full_name, email, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);

  if (data) return data;

  // Fallback: create profile row if trigger hasn't run yet
  const { data: created, error: insertError } = await client
    .from('profiles')
    .upsert(
      {
        id: userId,
        full_name: fallbackName,
        email: fallbackEmail,
      },
      { onConflict: 'id' }
    )
    .select('id, full_name, email, created_at, updated_at')
    .single();

  if (insertError) throw new Error(insertError.message);
  return created;
}

export async function updateUserProfile(userId, { fullName }) {
  const client = assertSupabase();
  const { data, error } = await client
    .from('profiles')
    .update({ full_name: fullName.trim() })
    .eq('id', userId)
    .select('id, full_name, email, created_at, updated_at')
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function fetchResumeAnalyses(userId) {
  const client = assertSupabase();
  const { data, error } = await client
    .from('resume_analyses')
    .select(
      'id, user_id, resume_filename, target_role, resume_summary, overall_score, analysis_result, job_description, job_match_score, created_at'
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data || []).map(mapDbRowToAnalysis);
}

export async function saveResumeAnalysis(userId, { extraction, aiResponse, targetRole, jobDescription }) {
  const client = assertSupabase();
  const ai = aiResponse.analysis;

  const analysisResultPayload = {
    ...ai,
    _meta: {
      model: aiResponse.model,
      disclaimer: aiResponse.disclaimer,
      fileSize: extraction.fileSize,
      wordCount: extraction.word_count,
      characterCount: extraction.character_count,
    },
  };

  const { data, error } = await client
    .from('resume_analyses')
    .insert({
      user_id: userId,
      resume_filename: extraction.filename,
      target_role: aiResponse.target_role || targetRole || null,
      resume_summary: ai.summary,
      overall_score: ai.overall_score,
      analysis_result: analysisResultPayload,
      job_description: jobDescription || null,
      job_match_score: ai.job_match ? ai.job_match.match_score : null,
    })
    .select(
      'id, user_id, resume_filename, target_role, resume_summary, overall_score, analysis_result, job_description, job_match_score, created_at'
    )
    .single();

  if (error) throw new Error(error.message);
  return mapDbRowToAnalysis(data);
}

export async function deleteResumeAnalysis(userId, analysisId) {
  const client = assertSupabase();
  const { error } = await client
    .from('resume_analyses')
    .delete()
    .eq('id', analysisId)
    .eq('user_id', userId);

  if (error) throw new Error(error.message);
}
