import {
  College,
  CollegeType,
  Degree,
  Exam,
  ExamLevel,
  QuizAnswer,
  QuizResult,
  Scholarship,
  ScholarshipScope,
  Stream,
} from '../types/api';
import { QUIZ_QUESTIONS } from './mockData';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatINRRange(minSalary: number, maxSalary: number): string {
  const minLakh = (minSalary / 100000).toFixed(1).replace(/\.0$/, '');
  const maxLakh = (maxSalary / 100000).toFixed(1).replace(/\.0$/, '');
  return `₹${minLakh}L – ₹${maxLakh}L / yr`;
}

export function evaluateQuizSubmission(answers: QuizAnswer[]): QuizResult {
  const rawPoints: Record<Stream, number> = {
    SCIENCE: 0,
    COMMERCE: 0,
    ARTS: 0,
  };

  for (const ans of answers) {
    const question = QUIZ_QUESTIONS.find((q) => q.id === ans.questionId);
    if (!question) continue;
    const chosen = question.options.find((o) => o.value === ans.selectedValue);
    if (!chosen) continue;

    rawPoints[chosen.streamHint] += 10;
    // Secondary signal from option index/value
    if (ans.selectedValue === 4) {
      rawPoints.SCIENCE += 2;
      rawPoints.COMMERCE += 2;
    }
  }

  const total = rawPoints.SCIENCE + rawPoints.COMMERCE + rawPoints.ARTS;
  const safeTotal = total > 0 ? total : 1;

  const scienceScore = Math.round((rawPoints.SCIENCE / safeTotal) * 100);
  const commerceScore = Math.round((rawPoints.COMMERCE / safeTotal) * 100);
  const artsScore = Math.max(0, 100 - scienceScore - commerceScore);

  const streamScores: { stream: Stream; score: number }[] = [
    { stream: 'SCIENCE', score: scienceScore },
    { stream: 'COMMERCE', score: commerceScore },
    { stream: 'ARTS', score: artsScore },
  ];
  const ranked = [...streamScores].sort((a, b) => b.score - a.score);

  const recommendedStream = ranked[0].stream;
  const leadMargin = ranked[0].score - ranked[1].score;
  const matchPercentage = Math.min(97, Math.max(68, 72 + Math.round(leadMargin * 0.6)));

  // Pick specific career based on dominant stream & question 4/9 preference
  const q4 = answers.find((a) => a.questionId === 4)?.selectedValue;
  const q1 = answers.find((a) => a.questionId === 1)?.selectedValue;

  let recommendedCareer = 'Software Engineer';
  let rationale = '';
  let suggestedDegrees: string[] = [];
  let suggestedExams: string[] = [];

  if (recommendedStream === 'SCIENCE') {
    if (q4 === 1 && q1 === 4) {
      recommendedCareer = 'Data Scientist';
    } else if (answers.find((a) => a.questionId === 2)?.selectedValue === 1 && q1 === 3) {
      recommendedCareer = 'Medical Specialist (MBBS)';
    } else {
      recommendedCareer = 'Software Engineer';
    }
    rationale =
      'Your choices show strong comfort with analytical problem-solving, structured experimentation, and technical systems—ideal for Science & Computing pathways.';
    suggestedDegrees = ['B.Tech CSE', 'B.Sc Data Science', 'MBBS'];
    suggestedExams = ['JEE Main', 'CUET UG', 'NEET UG', 'MHT-CET'];
  } else if (recommendedStream === 'COMMERCE') {
    recommendedCareer = q4 === 4 ? 'FinTech Product Manager' : 'Chartered Accountant';
    rationale =
      'You consistently gravitate toward financial reasoning, resource optimisation, and measurable market outcomes—strong indicators for Commerce and Finance.';
    suggestedDegrees = ['B.Com (Hons)', 'CA (ICAI)', 'BBA FinTech'];
    suggestedExams = ['CUET UG', 'CA Foundation', 'IPMAT'];
  } else {
    recommendedCareer = q1 === 3 && answers.find((a) => a.questionId === 11)?.selectedValue === 3
      ? 'Corporate & Policy Lawyer'
      : 'Product Designer & Policy Analyst';
    rationale =
      'Your responses highlight persuasive reasoning, human-centred thinking, and civic/creative insight—hallmarks of high-growth Humanities, Law, and Design tracks.';
    suggestedDegrees = ['B.A. LL.B.', 'B.A. Economics', 'B.Des'];
    suggestedExams = ['CLAT', 'CUET UG', 'UCEED'];
  }

  return {
    id: `res-${Date.now()}`,
    createdAt: new Date().toISOString(),
    recommendedStream,
    recommendedCareer,
    matchPercentage,
    scienceScore,
    commerceScore,
    artsScore,
    rationale,
    suggestedDegrees,
    suggestedExams,
  };
}

export function filterDegrees(
  degrees: Degree[],
  search: string,
  stream: Stream | 'ALL'
): Degree[] {
  const q = search.trim().toLowerCase();
  return degrees.filter((deg) => {
    const streamOk = stream === 'ALL' || deg.stream === stream;
    if (!streamOk) return false;
    if (!q) return true;
    return (
      deg.name.toLowerCase().includes(q) ||
      deg.shortName.toLowerCase().includes(q) ||
      deg.category.toLowerCase().includes(q) ||
      deg.entranceExams.some((ex) => ex.toLowerCase().includes(q))
    );
  });
}

export function filterColleges(
  colleges: College[],
  filters: {
    search: string;
    state: string;
    type: CollegeType | 'ALL';
    hostelOnly: boolean;
  }
): College[] {
  const q = filters.search.trim().toLowerCase();
  return colleges.filter((col) => {
    if (filters.state !== 'ALL' && col.state !== filters.state) return false;
    if (filters.type !== 'ALL' && col.type !== filters.type) return false;
    if (filters.hostelOnly && !col.hostelAvailable) return false;
    if (!q) return true;
    return (
      col.name.toLowerCase().includes(q) ||
      col.district.toLowerCase().includes(q) ||
      col.state.toLowerCase().includes(q) ||
      col.streamsOffered.some((s) => s.toLowerCase().includes(q))
    );
  });
}

export function filterExams(
  exams: Exam[],
  search: string,
  level: ExamLevel | 'ALL'
): Exam[] {
  const q = search.trim().toLowerCase();
  return exams.filter((ex) => {
    if (level !== 'ALL' && ex.examLevel !== level) return false;
    if (!q) return true;
    return (
      ex.shortName.toLowerCase().includes(q) ||
      ex.name.toLowerCase().includes(q) ||
      ex.conductingBody.toLowerCase().includes(q) ||
      ex.streamsApplicable.some((s) => s.toLowerCase().includes(q))
    );
  });
}

export function filterScholarships(
  scholarships: Scholarship[],
  filters: {
    search: string;
    scope: ScholarshipScope | 'ALL';
    girlsOnly: boolean;
  }
): Scholarship[] {
  const q = filters.search.trim().toLowerCase();
  return scholarships.filter((sch) => {
    if (filters.scope !== 'ALL' && sch.scope !== filters.scope) return false;
    if (filters.girlsOnly && !sch.girlsOnly) return false;
    if (!q) return true;
    return (
      sch.name.toLowerCase().includes(q) ||
      sch.providedBy.toLowerCase().includes(q) ||
      sch.scholarshipType.toLowerCase().includes(q)
    );
  });
}

export function generateCounselorReply(userInput: string): {
  text: string;
  suggestedLinks: { label: string; to: string }[];
} {
  const q = userInput.toLowerCase();

  if (q.includes('10th') || q.includes('stream') || q.includes('choose')) {
    return {
      text: 'After Class 10th, align your stream with both interest and eligibility: Science (PCM/PCB) keeps engineering, medicine, and data science open; Commerce with Maths unlocks CA, finance, and management; Arts/Humanities leads to Law (CLAT), Economics, Design, and Civil Services. Take our 12-question assessment for a personalised score split.',
      suggestedLinks: [
        { label: 'Take Career Quiz', to: '/quiz' },
        { label: 'View Stream Roadmaps', to: '/roadmap' },
      ],
    };
  }

  if (q.includes('college') || q.includes('engineering') || q.includes('govt') || q.includes('iit') || q.includes('nit')) {
    return {
      text: 'Top government & autonomous institutions include IIT Bombay, NIT Tiruchirappalli, COEP Pune, Jadavpur University (fees from ₹2,400/yr), AIIMS Delhi for medicine, and SRCC Delhi for commerce. You can filter our directory by State, Institution Type, and Hostel availability.',
      suggestedLinks: [
        { label: 'Browse Govt Colleges', to: '/colleges' },
        { label: 'Check JEE & CET Exams', to: '/exams' },
      ],
    };
  }

  if (q.includes('scholarship') || q.includes('fee') || q.includes('girl') || q.includes('aid')) {
    return {
      text: 'For Class 12 students, major scholarships include Central Sector Scheme (₹12,000/yr), DST INSPIRE SHE for Science (₹80,000/yr), and AICTE Pragati for Girl Students (₹50,000/yr). State portals like MahaDBT and Kanyashree also provide tuition support.',
      suggestedLinks: [
        { label: 'Explore Scholarships', to: '/scholarships' },
      ],
    };
  }

  if (q.includes('exam') || q.includes('cuet') || q.includes('clat') || q.includes('neet') || q.includes('jee')) {
    return {
      text: 'Key national exams to track in Class 12: JEE Main (Jan/Apr), NEET UG (May), CUET UG for Central Universities across all streams (May–June), CLAT for National Law Universities (December), and UCEED for IIT Design seats (January).',
      suggestedLinks: [
        { label: 'View All Exams', to: '/exams' },
        { label: 'Explore Matching Degrees', to: '/degrees' },
      ],
    };
  }

  return {
    text: 'I can help you pick a stream after Class 10th, shortlist government colleges, check entrance timelines (JEE, NEET, CUET, CLAT), or find scholarships. Ask me a specific question or jump straight into your assessment.',
    suggestedLinks: [
      { label: 'Start 2-Min Quiz', to: '/quiz' },
      { label: 'Explore Degrees', to: '/degrees' },
    ],
  };
}
