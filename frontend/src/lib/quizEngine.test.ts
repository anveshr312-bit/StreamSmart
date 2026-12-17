import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateQuizSubmission,
  filterColleges,
  filterDegrees,
  filterExams,
  filterScholarships,
  formatINR,
  formatINRRange,
  generateCounselorReply,
} from './quizEngine';
import { COLLEGES, DEGREES, EXAMS, QUIZ_QUESTIONS, SCHOLARSHIPS } from './mockData';
import { buildCareerGuidePdfBytes } from './pdfGuide';

test('evaluateQuizSubmission recommends SCIENCE when science-aligned options dominate', () => {
  const answers = QUIZ_QUESTIONS.map((q) => ({
    questionId: q.id,
    selectedValue: 1,
  }));
  const result = evaluateQuizSubmission(answers);
  assert.equal(result.recommendedStream, 'SCIENCE');
  assert.ok(result.scienceScore >= 70);
  assert.equal(result.scienceScore + result.commerceScore + result.artsScore, 100);
  assert.ok(result.matchPercentage >= 68 && result.matchPercentage <= 97);
});

test('evaluateQuizSubmission recommends COMMERCE when commerce-aligned options dominate', () => {
  const answers = QUIZ_QUESTIONS.map((q) => ({
    questionId: q.id,
    selectedValue: 2,
  }));
  const result = evaluateQuizSubmission(answers);
  assert.equal(result.recommendedStream, 'COMMERCE');
  assert.ok(result.commerceScore >= 70);
  assert.equal(result.scienceScore + result.commerceScore + result.artsScore, 100);
});

test('evaluateQuizSubmission recommends ARTS when arts-aligned options dominate', () => {
  const answers = QUIZ_QUESTIONS.map((q) => ({
    questionId: q.id,
    selectedValue: 3,
  }));
  const result = evaluateQuizSubmission(answers);
  assert.equal(result.recommendedStream, 'ARTS');
  assert.ok(result.artsScore >= 70);
  assert.equal(result.scienceScore + result.commerceScore + result.artsScore, 100);
});

test('filterDegrees filters by stream and entrance exam keyword', () => {
  const commerceOnly = filterDegrees(DEGREES, '', 'COMMERCE');
  assert.ok(commerceOnly.length > 0);
  assert.ok(commerceOnly.every((d) => d.stream === 'COMMERCE'));

  const clatDegrees = filterDegrees(DEGREES, 'CLAT', 'ALL');
  assert.equal(clatDegrees.length, 1);
  assert.equal(clatDegrees[0].slug, 'ba-llb-honours');
});

test('filterColleges filters by state, type, hostel, and district query', () => {
  const mhGov = filterColleges(COLLEGES, {
    search: 'Pune',
    state: 'Maharashtra',
    type: 'GOVERNMENT',
    hostelOnly: true,
  });
  assert.equal(mhGov.length, 1);
  assert.equal(mhGov[0].district, 'Pune');

  const noHostel = filterColleges(COLLEGES, {
    search: 'Chandigarh',
    state: 'ALL',
    type: 'ALL',
    hostelOnly: true,
  });
  assert.equal(noHostel.length, 0);
});

test('filterExams and filterScholarships apply multi-criteria filters accurately', () => {
  const stateExams = filterExams(EXAMS, '', 'STATE');
  assert.ok(stateExams.every((e) => e.examLevel === 'STATE'));

  const centralGirls = filterScholarships(SCHOLARSHIPS, {
    search: '',
    scope: 'CENTRAL',
    girlsOnly: true,
  });
  assert.ok(centralGirls.length >= 2);
  assert.ok(centralGirls.every((s) => s.scope === 'CENTRAL' && s.girlsOnly));
});

test('formatINR and formatINRRange format Indian Rupees cleanly', () => {
  assert.equal(formatINR(50000), '₹50,000');
  assert.equal(formatINRRange(700000, 2800000), '₹7L – ₹28L / yr');
});

test('generateCounselorReply returns relevant links for Class 10th stream query', () => {
  const reply = generateCounselorReply('Which stream after 10th?');
  assert.ok(reply.text.length > 30);
  assert.ok(reply.suggestedLinks.some((l) => l.to === '/quiz'));
});

test('buildCareerGuidePdfBytes produces a valid PDF-1.4 document header and EOF', () => {
  const res = evaluateQuizSubmission(
    QUIZ_QUESTIONS.map((q) => ({ questionId: q.id, selectedValue: 1 }))
  );
  const bytes = buildCareerGuidePdfBytes(res, null);
  const text = new TextDecoder().decode(bytes);
  assert.ok(text.startsWith('%PDF-1.4'));
  assert.ok(text.includes('%%EOF'));
  assert.ok(text.includes('StreamSmart'));
});
