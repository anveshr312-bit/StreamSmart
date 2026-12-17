import type {
  AuthResponse,
  ChatResponse,
  College,
  Degree,
  EntranceExam,
  QuizQuestion,
  QuizResult,
  Scholarship,
  User,
} from '../types/api';
import { supabase } from './supabase';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const TOKEN_KEY = 'cp_token';
const USER_KEY = 'cp_user';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): User | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function setAuthStorage(token: string, user: User) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthStorage() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    const errMsg =
      typeof data === 'object' && data !== null && 'error' in data
        ? String((data as { error: unknown }).error)
        : `Request failed (${res.status})`;
    throw new Error(errMsg);
  }

  return data as T;
}

function mapDegreeRow(r: Record<string, unknown>): Degree {
  return {
    id: Number(r.id),
    slug: String(r.slug),
    name: String(r.name),
    stream: String(r.stream) as Degree['stream'],
    duration: String(r.duration),
    durationYears: Number(r.duration_years ?? r.durationYears ?? 3),
    description: r.description ? String(r.description) : undefined,
    eligibility: r.eligibility ? String(r.eligibility) : undefined,
    entranceExams: (r.entrance_exams ?? r.entranceExams) ? String(r.entrance_exams ?? r.entranceExams) : undefined,
    minSalary: r.min_salary != null ? Number(r.min_salary) : (r.minSalary != null ? Number(r.minSalary) : undefined),
    maxSalary: r.max_salary != null ? Number(r.max_salary) : (r.maxSalary != null ? Number(r.maxSalary) : undefined),
    category: r.category ? String(r.category) : undefined,
    isNiche: Boolean(r.is_niche ?? r.isNiche),
    isActive: Boolean(r.is_active ?? r.isActive ?? true),
  };
}

function mapCollegeRow(r: Record<string, unknown>): College {
  return {
    id: Number(r.id),
    name: String(r.name),
    shortName: (r.short_name ?? r.shortName) ? String(r.short_name ?? r.shortName) : undefined,
    state: String(r.state),
    district: String(r.district),
    city: r.city ? String(r.city) : undefined,
    website: r.website ? String(r.website) : undefined,
    type: String(r.type ?? 'GOVERNMENT') as College['type'],
    gender: String(r.gender ?? 'COED') as College['gender'],
    nirfRanking: r.nirf_ranking != null ? Number(r.nirf_ranking) : undefined,
    naacGrade: r.naac_grade ? String(r.naac_grade) : undefined,
    hostelAvailable: Boolean(r.hostel_available),
    placementRating: r.placement_rating != null ? Number(r.placement_rating) : undefined,
    streamsOffered: r.streams_offered ? String(r.streams_offered) : undefined,
    annualFeesMin: r.annual_fees_min != null ? Number(r.annual_fees_min) : undefined,
    annualFeesMax: r.annual_fees_max != null ? Number(r.annual_fees_max) : undefined,
  };
}

function mapExamRow(r: Record<string, unknown>): EntranceExam {
  return {
    id: Number(r.id),
    name: String(r.name),
    shortName: String(r.short_name ?? r.shortName),
    description: r.description ? String(r.description) : undefined,
    conductingBody: r.conducting_body ? String(r.conducting_body) : undefined,
    examLevel: String(r.exam_level) as EntranceExam['examLevel'],
    streamsApplicable: r.streams_applicable ? String(r.streams_applicable) : undefined,
    eligibilityClass: r.eligibility_class ? (String(r.eligibility_class) as EntranceExam['eligibilityClass']) : undefined,
    examMode: r.exam_mode ? (String(r.exam_mode) as EntranceExam['examMode']) : undefined,
    officialWebsite: r.official_website ? String(r.official_website) : undefined,
  };
}

function mapScholarshipRow(r: Record<string, unknown>): Scholarship {
  return {
    id: Number(r.id),
    name: String(r.name),
    description: r.description ? String(r.description) : undefined,
    providedBy: r.provided_by ? String(r.provided_by) : undefined,
    scholarshipType: String(r.scholarship_type),
    eligibleStreams: r.eligible_streams ? String(r.eligible_streams) : undefined,
    eligibleGender: r.eligible_gender ? (String(r.eligible_gender) as Scholarship['eligibleGender']) : 'ALL',
    amountPerYear: r.amount_per_year != null ? Number(r.amount_per_year) : undefined,
    officialLink: r.official_link ? String(r.official_link) : undefined,
    state: r.state ? String(r.state) : undefined,
    isCentral: Boolean(r.is_central),
  };
}

export const api = {
  health: () => request<{ status: string; message: string }>('/health'),

  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    mobile?: string;
    currentClass: 'CLASS_10' | 'CLASS_12' | 'PASSED';
  }) => request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),

  me: () => request<User>('/auth/me'),

  getQuizQuestions: async (): Promise<QuizQuestion[]> => {
    const data = await request<{ questions: QuizQuestion[] }>('/quiz/questions');
    return data.questions || [];
  },

  submitQuiz: async (answers: Record<string, string>): Promise<QuizResult> => {
    let result: QuizResult;
    try {
      result = await request<QuizResult>('/quiz/predict', {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
    } catch {
      result = await request<QuizResult>('/quiz/submit', {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
    }
    if (supabase) {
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
          answers_json: JSON.stringify(answers),
        });
      }
    }
    return result;
  },

  predictQuizGuest: (answers: Record<string, string>) =>
    request<QuizResult>('/quiz/predict', { method: 'POST', body: JSON.stringify({ answers }) }),

  getQuizHistory: async (): Promise<QuizResult[]> => {
    if (supabase) {
      const { data: userData } = await supabase.auth.getUser();
      if (userData.user) {
        const { data, error } = await supabase
          .from('quiz_results')
          .select('*')
          .order('taken_at', { ascending: false });
        if (!error && data) {
          return data.map((r) => ({
            id: Number(r.id),
            scienceScore: Number(r.science_score),
            commerceScore: Number(r.commerce_score),
            artsScore: Number(r.arts_score),
            recommendedStream: String(r.recommended_stream),
            recommendedCareer: r.recommended_career ? String(r.recommended_career) : undefined,
            matchPercentage: Number(r.match_percentage),
            takenAt: r.taken_at ? String(r.taken_at) : undefined,
          }));
        }
      }
    }
    return request<QuizResult[]>('/quiz/history');
  },

  getDegrees: async (stream?: string): Promise<Degree[]> => {
    if (supabase) {
      let query = supabase.from('degrees').select('*').order('id');
      if (stream && stream !== 'ALL') query = query.eq('stream', stream.toUpperCase());
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map((r) => mapDegreeRow(r as Record<string, unknown>));
      }
    }
    return request<Degree[]>(
      stream && stream !== 'ALL' ? `/degrees?stream=${encodeURIComponent(stream)}` : '/degrees'
    );
  },

  getDegreeBySlug: async (slug: string): Promise<Degree> => {
    if (supabase) {
      const { data, error } = await supabase.from('degrees').select('*').eq('slug', slug).maybeSingle();
      if (!error && data) return mapDegreeRow(data as Record<string, unknown>);
    }
    return request<Degree>(`/degrees/${encodeURIComponent(slug)}`);
  },

  getColleges: async (): Promise<College[]> => {
    if (supabase) {
      const { data, error } = await supabase.from('colleges').select('*').order('id');
      if (!error && data && data.length > 0) {
        return data.map((r) => mapCollegeRow(r as Record<string, unknown>));
      }
    }
    return request<College[]>('/colleges');
  },

  getExams: async (): Promise<EntranceExam[]> => {
    if (supabase) {
      const { data, error } = await supabase.from('entrance_exams').select('*').order('id');
      if (!error && data && data.length > 0) {
        return data.map((r) => mapExamRow(r as Record<string, unknown>));
      }
    }
    return request<EntranceExam[]>('/exams');
  },

  getScholarships: async (): Promise<Scholarship[]> => {
    if (supabase) {
      const { data, error } = await supabase.from('scholarships').select('*').order('id');
      if (!error && data && data.length > 0) {
        return data.map((r) => mapScholarshipRow(r as Record<string, unknown>));
      }
    }
    return request<Scholarship[]>('/scholarships');
  },

  sendChatMessage: (message: string) =>
    request<ChatResponse>('/chatbot/message', { method: 'POST', body: JSON.stringify({ message }) }),

  downloadCareerGuidePdf: async () => {
    const token = getStoredToken();
    const res = await fetch(`${API_BASE}/pdf/career-guide`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('Backend PDF export requires a backend session.');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'StreamSmart-Guide.pdf';
    a.click();
    URL.revokeObjectURL(url);
  },
};
