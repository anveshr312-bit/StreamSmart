export interface User {
  id: number;
  fullName: string;
  email: string;
  mobile?: string;
  currentClass: 'CLASS_10' | 'CLASS_12' | 'PASSED';
  role: 'STUDENT' | 'ADMIN';
}

export interface AuthResponse {
  token: string;
  tokenType?: string;
  user: User;
}

export interface QuizOption {
  icon?: string;
  text: string;
  value: number;
  stream?: string;
  nextQuestionId?: number;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: QuizOption[];
  nextQuestionId?: number;
}

export interface QuizResult {
  id?: number;
  scienceScore: number;
  commerceScore: number;
  artsScore: number;
  recommendedStream: string;
  recommendedCareer?: string;
  matchPercentage: number;
  answersJson?: string;
  takenAt?: string;
}

export interface Degree {
  id: number;
  slug: string;
  name: string;
  stream: 'SCIENCE' | 'COMMERCE' | 'ARTS';
  duration: string;
  durationYears: number;
  description?: string;
  eligibility?: string;
  entranceExams?: string;
  minSalary?: number;
  maxSalary?: number;
  category?: string;
  isNiche?: boolean;
  isActive?: boolean;
}

export interface College {
  id: number;
  collegeCode?: string;
  name: string;
  shortName?: string;
  state: string;
  district: string;
  city?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  establishedYear?: number;
  type: 'GOVERNMENT' | 'GOVERNMENT_AIDED' | 'AUTONOMOUS';
  gender: 'COED' | 'GIRLS' | 'BOYS';
  nirfRanking?: number;
  naacGrade?: string;
  hostelAvailable?: boolean;
  hostelCapacity?: number;
  placementRating?: number;
  sportsGround?: boolean;
  library?: boolean;
  computerLab?: boolean;
  scienceLab?: boolean;
  streamsOffered?: string;
  annualFeesMin?: number;
  annualFeesMax?: number;
  totalSeats?: number;
}

export interface EntranceExam {
  id: number;
  name: string;
  shortName: string;
  description?: string;
  conductingBody?: string;
  examLevel: 'NATIONAL' | 'STATE' | 'UNIVERSITY';
  streamsApplicable?: string;
  eligibilityClass?: 'CLASS_10' | 'CLASS_12' | 'GRADUATE';
  minPercentage?: number;
  examMode?: 'ONLINE' | 'OFFLINE' | 'BOTH';
  applicationStartDate?: string;
  applicationEndDate?: string;
  examDate?: string;
  resultDate?: string;
  officialWebsite?: string;
  applicationLink?: string;
  examFee?: number;
}

export interface Scholarship {
  id: number;
  name: string;
  description?: string;
  providedBy?: string;
  scholarshipType: string;
  eligibleStreams?: string;
  eligibleClasses?: string;
  eligibleCategories?: string;
  eligibleGender?: 'ALL' | 'GIRLS' | 'BOYS';
  minPercentage?: number;
  familyIncomeLimit?: number;
  amountPerYear?: number;
  applicationStartDate?: string;
  applicationEndDate?: string;
  officialLink?: string;
  state?: string;
  isCentral?: boolean;
}

export interface ChatResponse {
  message: string;
  quickReplies?: string[];
  confidence?: number;
}
