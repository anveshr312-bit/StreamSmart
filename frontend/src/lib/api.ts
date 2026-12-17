import {
  AuthResponse,
  College,
  Degree,
  Exam,
  LoginPayload,
  QuizQuestion,
  QuizResult,
  QuizSubmission,
  RegisterPayload,
  RoadmapStage,
  Scholarship,
  Stream,
  StudentUser,
} from '../types/api';
import {
  COLLEGES,
  DEGREES,
  EXAMS,
  QUIZ_QUESTIONS,
  ROADMAPS_BY_STREAM,
  SCHOLARSHIPS,
} from './mockData';
import { evaluateQuizSubmission, generateCounselorReply } from './quizEngine';
import { isSupabaseConfigured, supabase } from './supabase';

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api/v1';

const STORAGE_KEYS = {
  AUTH_TOKEN: 'streamsmart_token',
  CURRENT_USER: 'streamsmart_user',
  QUIZ_HISTORY: 'streamsmart_quiz_history',
  LATEST_RESULT: 'streamsmart_latest_result',
};

const SEED_DEMO_RESULT: QuizResult = {
  id: 'res-seed-1',
  createdAt: '2026-11-18T10:30:00.000Z',
  recommendedStream: 'SCIENCE',
  recommendedCareer: 'Software Engineer',
  matchPercentage: 89,
  scienceScore: 54,
  commerceScore: 28,
  artsScore: 18,
  rationale:
    'Strong affinity for analytical systems, mathematics, and structured problem solving across engineering and computing.',
  suggestedDegrees: ['B.Tech CSE', 'B.Sc Data Science'],
  suggestedExams: ['JEE Main', 'CUET UG', 'MHT-CET'],
};

async function tryBackendFetch<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {}),
    };
    const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function normalizeStream(raw?: string | null): Stream {
  const upper = String(raw || 'SCIENCE').trim().toUpperCase();
  if (upper.includes('COMMERCE')) return 'COMMERCE';
  if (upper.includes('ART')) return 'ARTS';
  return 'SCIENCE';
}

function parseStreamsList(raw?: string | null): Stream[] {
  if (!raw) return ['SCIENCE'];
  const parts = raw
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);
  const mapped: Stream[] = [];
  for (const p of parts) {
    if (p.includes('SCI')) mapped.push('SCIENCE');
    else if (p.includes('COM')) mapped.push('COMMERCE');
    else if (p.includes('ART') || p.includes('HUM')) mapped.push('ARTS');
  }
  return mapped.length > 0 ? Array.from(new Set(mapped)) : ['SCIENCE'];
}

function splitList(raw?: string | null, fallback: string[] = []): string[] {
  if (!raw) return fallback;
  const items = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length > 0 ? items : fallback;
}

function mapBackendDegree(d: Record<string, unknown>): Degree {
  const stream = normalizeStream(String(d.stream || 'SCIENCE'));
  const name = String(d.name || 'Degree Program');
  const desc = String(
    d.description || `${name} undergraduate program in the ${stream} stream.`
  );
  return {
    id: String(d.id ?? d.slug ?? name),
    slug: String(d.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')),
    name,
    shortName: String(d.shortName || name.split('(')[0].trim()),
    stream,
    category: String(d.category || stream),
    duration: String(d.duration || '3 Years'),
    isNiche: Boolean(d.isNiche ?? d.is_niche),
    minSalary: Number(d.minSalary ?? d.min_salary ?? 400000),
    maxSalary: Number(d.maxSalary ?? d.max_salary ?? 1400000),
    shortDescription: desc.length > 130 ? `${desc.slice(0, 127)}...` : desc,
    fullDescription: desc,
    entranceExams: Array.isArray(d.entranceExams)
      ? (d.entranceExams as string[])
      : splitList(String(d.entranceExams ?? d.entrance_exams ?? ''), ['CUET UG']),
    eligibility: String(d.eligibility || '10+2 from a recognized board'),
    topCareerRoles:
      stream === 'SCIENCE'
        ? ['Software Engineer', 'Data Analyst', 'Research Associate']
        : stream === 'COMMERCE'
        ? ['Financial Analyst', 'Chartered Accountant', 'Business Strategist']
        : ['Legal Associate', 'UX Designer', 'Policy Analyst'],
  };
}

function mapBackendCollege(c: Record<string, unknown>): College {
  const rawType = String(c.type || 'GOVERNMENT').toUpperCase();
  const type =
    rawType === 'GOVERNMENT_AIDED' || rawType === 'AUTONOMOUS' ? rawType : 'GOVERNMENT';
  const streams = Array.isArray(c.streamsOffered)
    ? (c.streamsOffered as Stream[])
    : parseStreamsList(String(c.streamsOffered ?? c.streams_offered ?? 'SCIENCE'));
  return {
    id: String(c.id ?? c.name),
    name: String(c.name || 'Government College'),
    type,
    district: String(c.district || c.city || 'Central'),
    state: String(c.state || 'India'),
    naacGrade: String(c.naacGrade ?? c.naac_grade ?? 'A'),
    nirfRanking:
      c.nirfRanking != null
        ? Number(c.nirfRanking)
        : c.nirf_ranking != null
        ? Number(c.nirf_ranking)
        : null,
    streamsOffered: streams,
    annualFeesMin: Number(c.annualFeesMin ?? c.annual_fees_min ?? 25000),
    placementRating: Number(c.placementRating ?? c.placement_rating ?? 4.2),
    hostelAvailable: Boolean(c.hostelAvailable ?? c.hostel_available),
    website: String(c.website || 'https://www.education.gov.in'),
    notablePrograms: streams.map((s) =>
      s === 'SCIENCE' ? 'B.Tech / B.Sc' : s === 'COMMERCE' ? 'B.Com / BBA' : 'BA / LLB'
    ),
  };
}

function mapBackendExam(e: Record<string, unknown>): Exam {
  const rawLevel = String(e.examLevel ?? e.exam_level ?? 'NATIONAL').toUpperCase();
  const examLevel =
    rawLevel === 'STATE' || rawLevel === 'UNIVERSITY' ? rawLevel : 'NATIONAL';
  return {
    id: String(e.id ?? e.shortName ?? e.name),
    shortName: String(e.shortName ?? e.short_name ?? 'EXAM'),
    name: String(e.name || 'Entrance Exam'),
    examLevel,
    conductingBody: String(e.conductingBody ?? e.conducting_body ?? 'NTA'),
    streamsApplicable: Array.isArray(e.streamsApplicable)
      ? (e.streamsApplicable as Stream[])
      : parseStreamsList(String(e.streamsApplicable ?? e.streams_applicable ?? 'SCIENCE')),
    examDate: String(e.examDate ?? e.exam_date ?? 'Annual Cycle'),
    examMode: String(e.examMode ?? e.exam_mode ?? 'ONLINE'),
    officialWebsite: String(e.officialWebsite ?? e.official_website ?? 'https://nta.ac.in'),
    eligibilitySummary: String(
      e.description || `Eligibility: ${String(e.eligibilityClass ?? e.eligibility_class ?? 'Class 12')}`
    ),
  };
}

function mapBackendScholarship(s: Record<string, unknown>): Scholarship {
  const isCentral = Boolean(s.isCentral ?? s.is_central);
  const rawGender = String(s.eligibleGender ?? s.eligible_gender ?? 'ALL').toUpperCase();
  return {
    id: String(s.id ?? s.name),
    name: String(s.name || 'Scholarship Scheme'),
    scope: isCentral ? 'CENTRAL' : 'STATE',
    scholarshipType: String(s.scholarshipType ?? s.scholarship_type ?? 'MERIT').replace('_', ' '),
    providedBy: String(s.providedBy ?? s.provided_by ?? 'Government of India'),
    eligibleStreams: Array.isArray(s.eligibleStreams)
      ? (s.eligibleStreams as Stream[])
      : parseStreamsList(
          String(s.eligibleStreams ?? s.eligible_streams ?? 'SCIENCE, COMMERCE, ARTS')
        ),
    amountPerYear: Number(s.amountPerYear ?? s.amount_per_year ?? 25000),
    girlsOnly: rawGender === 'GIRLS',
    officialLink: String(s.officialLink ?? s.official_link ?? 'https://scholarships.gov.in'),
    eligibilityNote: String(
      s.description || 'Merit and income criteria apply as per official guidelines.'
    ),
  };
}

function streamDefaults(stream: Stream) {
  if (stream === 'SCIENCE') {
    return {
      degrees: ['B.Tech CSE', 'B.Sc Data Science', 'MBBS'],
      exams: ['JEE Main', 'NEET UG', 'CUET UG'],
    };
  }
  if (stream === 'COMMERCE') {
    return {
      degrees: ['B.Com (Hons)', 'BBA Finance', 'BA Economics'],
      exams: ['CUET UG', 'IPMAT', 'CA Foundation'],
    };
  }
  return {
    degrees: ['BA LLB', 'BA (Hons) Psychology', 'B.Des UX Design'],
    exams: ['CLAT', 'CUET UG', 'NID DAT'],
  };
}

export async function fetchQuizQuestions(): Promise<QuizQuestion[]> {
  const remote = await tryBackendFetch<{ questions?: Record<string, unknown>[] }>(
    '/quiz/questions'
  );
  if (remote?.questions && remote.questions.length >= 12) {
    return remote.questions.slice(0, 12).map((q, idx) => ({
      id: Number(q.id ?? idx + 1),
      question: String(q.question || QUIZ_QUESTIONS[idx]?.question || ''),
      category: QUIZ_QUESTIONS[idx]?.category || 'Aptitude & Interest',
      options: Array.isArray(q.options)
        ? q.options.map((opt: Record<string, unknown>) => ({
            label: String(opt.text ?? opt.label ?? ''),
            value: Number(opt.value ?? 0),
            streamHint: normalizeStream(String(opt.stream || 'SCIENCE')),
          }))
        : QUIZ_QUESTIONS[idx]?.options || [],
    }));
  }
  return QUIZ_QUESTIONS;
}

export async function submitQuiz(payload: QuizSubmission): Promise<QuizResult> {
  const answersMap: Record<string, string> = {};
  for (const a of payload.answers) {
    answersMap[String(a.questionId)] = String(a.selectedValue);
  }

  const remote = await tryBackendFetch<Record<string, unknown>>('/quiz/predict', {
    method: 'POST',
    body: JSON.stringify({ answers: answersMap }),
  });

  let result: QuizResult;
  if (remote && remote.recommendedStream) {
    const stream = normalizeStream(String(remote.recommendedStream));
    const defaults = streamDefaults(stream);
    result = {
      id: String(remote.id ?? `res-${Date.now()}`),
      createdAt: String(remote.takenAt ?? new Date().toISOString()),
      recommendedStream: stream,
      recommendedCareer: String(remote.recommendedCareer || 'Career Strategist'),
      matchPercentage: Number(remote.matchPercentage ?? 80),
      scienceScore: Number(remote.scienceScore ?? 34),
      commerceScore: Number(remote.commerceScore ?? 33),
      artsScore: Number(remote.artsScore ?? 33),
      rationale: `Predicted by StreamSmart ML engine based on your 12-question aptitude profile (${stream} alignment).`,
      suggestedDegrees: defaults.degrees,
      suggestedExams: defaults.exams,
    };
  } else {
    result = evaluateQuizSubmission(payload.answers);
  }

  if (isSupabaseConfigured && supabase) {
    const { data: userData } = await supabase.auth.getUser();
    if (userData.user) {
      await supabase.from('quiz_results').insert({
        user_id: userData.user.id,
        science_score: result.scienceScore,
        commerce_score: result.commerceScore,
        arts_score: result.artsScore,
        recommended_stream: result.recommendedStream,
        recommended_career: result.recommendedCareer,
        match_percentage: result.matchPercentage,
        answers_json: JSON.stringify(answersMap),
      });
    }
  }

  localStorage.setItem(STORAGE_KEYS.LATEST_RESULT, JSON.stringify(result));
  const history = getStoredQuizHistory();
  localStorage.setItem(STORAGE_KEYS.QUIZ_HISTORY, JSON.stringify([result, ...history]));

  return result;
}

export function getLatestQuizResult(): QuizResult | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LATEST_RESULT);
    return raw ? (JSON.parse(raw) as QuizResult) : null;
  } catch {
    return null;
  }
}

export function getStoredQuizHistory(): QuizResult[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.QUIZ_HISTORY);
    if (!raw) {
      return [SEED_DEMO_RESULT];
    }
    const parsed = JSON.parse(raw) as QuizResult[];
    return parsed.length > 0 ? parsed : [SEED_DEMO_RESULT];
  } catch {
    return [SEED_DEMO_RESULT];
  }
}

export async function fetchQuizHistory(): Promise<QuizResult[]> {
  if (isSupabaseConfigured && supabase) {
    const { data: userData } = await supabase.auth.getUser();
    if (userData.user) {
      const { data, error } = await supabase
        .from('quiz_results')
        .select('*')
        .order('taken_at', { ascending: false });
      if (!error && data && data.length > 0) {
        return data.map((r) => {
          const stream = normalizeStream(String(r.recommended_stream));
          const defaults = streamDefaults(stream);
          return {
            id: String(r.id),
            createdAt: String(r.taken_at),
            recommendedStream: stream,
            recommendedCareer: String(r.recommended_career || 'Career Advisor Pick'),
            matchPercentage: Number(r.match_percentage),
            scienceScore: Number(r.science_score),
            commerceScore: Number(r.commerce_score),
            artsScore: Number(r.arts_score),
            rationale: `Saved ${stream} stream assessment.`,
            suggestedDegrees: defaults.degrees,
            suggestedExams: defaults.exams,
          };
        });
      }
    }
  }
  const remote = await tryBackendFetch<Record<string, unknown>[]>('/quiz/history');
  if (remote && remote.length > 0) {
    return remote.map((r) => {
      const stream = normalizeStream(String(r.recommendedStream));
      const defaults = streamDefaults(stream);
      return {
        id: String(r.id),
        createdAt: String(r.takenAt ?? new Date().toISOString()),
        recommendedStream: stream,
        recommendedCareer: String(r.recommendedCareer || 'Career Fit'),
        matchPercentage: Number(r.matchPercentage ?? 80),
        scienceScore: Number(r.scienceScore ?? 34),
        commerceScore: Number(r.commerceScore ?? 33),
        artsScore: Number(r.artsScore ?? 33),
        rationale: `Saved ${stream} stream assessment.`,
        suggestedDegrees: defaults.degrees,
        suggestedExams: defaults.exams,
      };
    });
  }
  return getStoredQuizHistory();
}

export async function fetchDegrees(): Promise<Degree[]> {
  const remote = await tryBackendFetch<Record<string, unknown>[]>('/degrees');
  if (remote && remote.length > 0) return remote.map(mapBackendDegree);

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('degrees').select('*').order('id');
    if (!error && data && data.length > 0) {
      return data.map((r) => mapBackendDegree(r as Record<string, unknown>));
    }
  }
  return DEGREES;
}

export async function fetchDegreeBySlug(slug: string): Promise<Degree | null> {
  const remote = await tryBackendFetch<Record<string, unknown>>(
    `/degrees/${encodeURIComponent(slug)}`
  );
  if (remote) return mapBackendDegree(remote);

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('degrees')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();
    if (!error && data) return mapBackendDegree(data as Record<string, unknown>);
  }
  return DEGREES.find((d) => d.slug === slug) || null;
}

export async function fetchColleges(): Promise<College[]> {
  const remote = await tryBackendFetch<Record<string, unknown>[]>('/colleges');
  if (remote && remote.length > 0) return remote.map(mapBackendCollege);

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('colleges').select('*').order('id');
    if (!error && data && data.length > 0) {
      return data.map((r) => mapBackendCollege(r as Record<string, unknown>));
    }
  }
  return COLLEGES;
}

export async function fetchExams(): Promise<Exam[]> {
  const remote = await tryBackendFetch<Record<string, unknown>[]>('/exams');
  if (remote && remote.length > 0) return remote.map(mapBackendExam);

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('entrance_exams').select('*').order('id');
    if (!error && data && data.length > 0) {
      return data.map((r) => mapBackendExam(r as Record<string, unknown>));
    }
  }
  return EXAMS;
}

export async function fetchScholarships(): Promise<Scholarship[]> {
  const remote = await tryBackendFetch<Record<string, unknown>[]>('/scholarships');
  if (remote && remote.length > 0) return remote.map(mapBackendScholarship);

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('scholarships').select('*').order('id');
    if (!error && data && data.length > 0) {
      return data.map((r) => mapBackendScholarship(r as Record<string, unknown>));
    }
  }
  return SCHOLARSHIPS;
}

export async function fetchRoadmap(stream: Stream): Promise<RoadmapStage[]> {
  return ROADMAPS_BY_STREAM[stream];
}

export async function askMargCounselor(message: string): Promise<{
  text: string;
  suggestedLinks: { label: string; to: string }[];
}> {
  const remote = await tryBackendFetch<{
    message?: string;
    quickReplies?: string[];
  }>('/chatbot/message', {
    method: 'POST',
    body: JSON.stringify({ message }),
  });
  if (remote?.message) {
    return {
      text: remote.message,
      suggestedLinks: [
        { label: 'Explore Degrees', to: '/degrees' },
        { label: 'Take Career Quiz', to: '/quiz' },
      ],
    };
  }
  return generateCounselorReply(message);
}

// --- Auth Services ---

function mapSupabaseStudent(supaUser: {
  id: string;
  email?: string;
  created_at?: string;
  user_metadata?: Record<string, unknown>;
}): StudentUser {
  const meta = supaUser.user_metadata || {};
  return {
    id: supaUser.id,
    fullName: String(meta.full_name || supaUser.email?.split('@')[0] || 'Student'),
    email: supaUser.email || '',
    currentClass: (meta.current_class as StudentUser['currentClass']) || 'CLASS_12',
    mobile: meta.mobile ? String(meta.mobile) : undefined,
    createdAt: supaUser.created_at || new Date().toISOString(),
  };
}

export async function loginStudent(payload: LoginPayload): Promise<AuthResponse> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: payload.email.trim(),
      password: payload.password,
    });
    if (error) throw new Error(error.message);
    if (data.user && data.session) {
      const auth: AuthResponse = {
        token: data.session.access_token,
        user: mapSupabaseStudent(data.user),
      };
      saveSession(auth);
      return auth;
    }
  }

  const remote = await tryBackendFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (remote) {
    saveSession(remote);
    return remote;
  }

  throw new Error('Invalid email or password.');
}

export async function registerStudent(payload: RegisterPayload): Promise<AuthResponse> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signUp({
      email: payload.email.trim(),
      password: payload.password,
      options: {
        data: {
          full_name: payload.fullName.trim(),
          current_class: payload.currentClass,
          mobile: payload.mobile?.trim() || null,
        },
      },
    });
    if (error) throw new Error(error.message);
    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: payload.fullName.trim(),
        email: payload.email.trim().toLowerCase(),
        mobile: payload.mobile?.trim() || null,
        current_class: payload.currentClass,
      });
      if (data.session) {
        const auth: AuthResponse = {
          token: data.session.access_token,
          user: mapSupabaseStudent(data.user),
        };
        saveSession(auth);
        return auth;
      }
      throw new Error('Account created! Please check your email to confirm before signing in.');
    }
  }

  const remote = await tryBackendFetch<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (remote) {
    saveSession(remote);
    return remote;
  }

  throw new Error('Registration failed. Please try again.');
}

export function saveSession(auth: AuthResponse): void {
  localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, auth.token);
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(auth.user));
}

export function getSavedUser(): StudentUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return raw ? (JSON.parse(raw) as StudentUser) : null;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  if (isSupabaseConfigured && supabase) {
    void supabase.auth.signOut();
  }
  localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
}
