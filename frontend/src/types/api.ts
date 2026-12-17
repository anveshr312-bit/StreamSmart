export type Stream = 'SCIENCE' | 'COMMERCE' | 'ARTS';

export type StudentClass = 'CLASS_10' | 'CLASS_12' | 'PASSED';

export type CollegeType = 'GOVERNMENT' | 'GOVERNMENT_AIDED' | 'AUTONOMOUS';

export type ExamLevel = 'NATIONAL' | 'STATE' | 'UNIVERSITY';

export type ScholarshipScope = 'CENTRAL' | 'STATE';

export interface QuizOption {
  label: string;
  value: number;
  streamHint: Stream;
}

export interface QuizQuestion {
  id: number;
  question: string;
  category: string;
  options: QuizOption[];
}

export interface QuizAnswer {
  questionId: number;
  selectedValue: number;
}

export interface QuizSubmission {
  answers: QuizAnswer[];
  studentId?: string;
}

export interface QuizResult {
  id: string;
  createdAt: string;
  recommendedStream: Stream;
  recommendedCareer: string;
  matchPercentage: number;
  scienceScore: number;
  commerceScore: number;
  artsScore: number;
  rationale: string;
  suggestedDegrees: string[];
  suggestedExams: string[];
}

export interface Degree {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  stream: Stream;
  category: string;
  duration: string;
  isNiche: boolean;
  minSalary: number; // INR per annum
  maxSalary: number; // INR per annum
  shortDescription: string;
  fullDescription: string;
  entranceExams: string[];
  eligibility: string;
  topCareerRoles: string[];
}

export interface College {
  id: string;
  name: string;
  type: CollegeType;
  district: string;
  state: string;
  naacGrade: string;
  nirfRanking: number | null;
  streamsOffered: Stream[];
  annualFeesMin: number; // INR
  placementRating: number; // out of 5
  hostelAvailable: boolean;
  website: string;
  notablePrograms: string[];
}

export interface Exam {
  id: string;
  shortName: string;
  name: string;
  examLevel: ExamLevel;
  conductingBody: string;
  streamsApplicable: Stream[];
  examDate: string;
  examMode: string;
  officialWebsite: string;
  eligibilitySummary: string;
}

export interface Scholarship {
  id: string;
  name: string;
  scope: ScholarshipScope;
  scholarshipType: string;
  providedBy: string;
  eligibleStreams: Stream[];
  amountPerYear: number; // INR
  girlsOnly: boolean;
  officialLink: string;
  eligibilityNote: string;
}

export interface RoadmapStage {
  stageNumber: number;
  stageLabel: string;
  title: string;
  timeframe: string;
  summary: string;
  keyItems: string[];
  actionTip: string;
}

export interface StudentUser {
  id: string;
  fullName: string;
  email: string;
  currentClass: StudentClass;
  mobile?: string;
  createdAt: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  currentClass: StudentClass;
  mobile?: string;
}

export interface AuthResponse {
  token: string;
  user: StudentUser;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'counselor';
  text: string;
  timestamp: string;
  suggestedLinks?: { label: string; to: string }[];
}
