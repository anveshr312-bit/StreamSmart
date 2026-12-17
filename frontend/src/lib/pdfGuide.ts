import { QuizResult, StudentUser } from '../types/api';
import { ROADMAPS_BY_STREAM } from './mockData';

function sanitizePdfText(input: string): string {
  return input
    .replace(/₹/g, 'INR ')
    .replace(/[–—]/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

/**
 * Generates a valid single-page PDF-1.4 document binary without external dependencies
 * or popup windows, suitable for direct Blob download inside sandboxed iframes.
 */
export function buildCareerGuidePdfBytes(
  result: QuizResult,
  student?: StudentUser | null
): Uint8Array {
  const roadmap = ROADMAPS_BY_STREAM[result.recommendedStream] || [];
  const lines: { text: string; size: number; bold?: boolean }[] = [
    { text: 'StreamSmart - Personalised Career & Education Guide', size: 16, bold: true },
    {
      text: student
        ? `Student: ${student.fullName} (${student.currentClass.replace('_', ' ')})`
        : 'Student: Guest Assessment Profile',
      size: 10,
    },
    { text: `Generated: ${new Date(result.createdAt).toLocaleDateString('en-IN')}`, size: 9 },
    { text: '------------------------------------------------------------------', size: 10 },
    { text: `Recommended Stream: ${result.recommendedStream}`, size: 13, bold: true },
    { text: `Primary Career Match: ${result.recommendedCareer} (${result.matchPercentage}% Match)`, size: 12, bold: true },
    {
      text: `Stream Breakdown: Science ${result.scienceScore}%  |  Commerce ${result.commerceScore}%  |  Arts ${result.artsScore}%`,
      size: 10,
    },
    { text: '------------------------------------------------------------------', size: 10 },
    { text: 'Assessment Summary:', size: 11, bold: true },
    ...wrapText(result.rationale, 82).map((l) => ({ text: l, size: 10 })),
    { text: ' ', size: 8 },
    { text: `Suggested Degrees: ${result.suggestedDegrees.join(', ')}`, size: 10, bold: true },
    { text: `Key Entrance Exams: ${result.suggestedExams.join(', ')}`, size: 10, bold: true },
    { text: '------------------------------------------------------------------', size: 10 },
    { text: `4-Stage ${result.recommendedStream} Roadmap:`, size: 12, bold: true },
  ];

  for (const stage of roadmap) {
    lines.push({
      text: `${stage.stageLabel}: ${stage.title} (${stage.timeframe})`,
      size: 10,
      bold: true,
    });
    for (const wrapped of wrapText(stage.summary, 80)) {
      lines.push({ text: `  ${wrapped}`, size: 9 });
    }
    for (const item of stage.keyItems.slice(0, 2)) {
      for (const wrapped of wrapText(`- ${item}`, 78)) {
        lines.push({ text: `    ${wrapped}`, size: 9 });
      }
    }
  }

  let y = 760;
  const contentOps: string[] = ['BT'];
  for (const line of lines) {
    if (y < 48) break;
    const fontKey = line.bold ? '/F2' : '/F1';
    contentOps.push(`${fontKey} ${line.size} Tf`);
    contentOps.push(`1 0 0 1 48 ${y} Tm`);
    contentOps.push(`(${sanitizePdfText(line.text)}) Tj`);
    y -= line.size + 6;
  }
  contentOps.push('ET');
  const streamBody = contentOps.join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamBody.length} >>\nstream\n${streamBody}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new TextEncoder().encode(pdf);
}

function wrapText(text: string, maxLen: number): string[] {
  const words = text.split(/\s+/);
  const result: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxLen) {
      current += ` ${word}`;
    } else {
      result.push(current);
      current = word;
    }
  }
  if (current) result.push(current);
  return result;
}

export function downloadCareerGuidePdf(result: QuizResult, student?: StudentUser | null): void {
  const bytes = buildCareerGuidePdfBytes(result, student);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `StreamSmart-${result.recommendedStream}-Career-Guide.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
