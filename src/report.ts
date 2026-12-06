import type { MatchAnalysis } from '../types';

export function buildReport(cv: string, job: string, a: MatchAnalysis): string {
  const line = '='.repeat(60);
  const out: string[] = [];

  out.push(line);
  out.push('MATCHPULSE AI — CV & JOB MATCH ANALYSIS');
  out.push(`Generated: ${new Date().toLocaleString()}`);
  out.push(line);
  out.push('');
  out.push(`MATCH SCORE: ${a.match_score}%`);
  out.push('');
  if (a.summary) {
    out.push('SUMMARY');
    out.push(a.summary);
    out.push('');
  }
  out.push('MATCHED SKILLS');
  out.push(a.matched_skills.length ? a.matched_skills.map((s) => `+ ${s}`).join('\n') : '(none detected)');
  out.push('');
  out.push('MISSING KEYWORDS');
  out.push(a.missing_keywords.length ? a.missing_keywords.map((s) => `- ${s}`).join('\n') : '(none detected)');
  out.push('');
  out.push('REWRITTEN HIGH-IMPACT BULLETS');
  a.rewritten_bullets.forEach((b, i) => out.push(`${i + 1}. ${b}`));
  out.push('');
  out.push('LIKELY INTERVIEW QUESTIONS');
  a.interview_questions.forEach((q, i) => {
    out.push(`Q${i + 1}. ${q.question}`);
    out.push(`   Tip: ${q.answer_tip}`);
    out.push('');
  });
  out.push(line);
  out.push('Confidentiality note: this report was generated client-side.');
  out.push('No CV or job description data was stored or transmitted to any');
  out.push('server other than the AI provider used for the analysis.');
  out.push(line);

  return out.join('\n');
}

export function downloadReport(cv: string, job: string, a: MatchAnalysis) {
  const report = buildReport(cv, job, a);
  const blob = new Blob([report], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const el = document.createElement('a');
  el.href = url;
  el.download = `matchpulse-analysis-${new Date().toISOString().slice(0, 10)}.md`;
  document.body.appendChild(el);
  el.click();
  document.body.removeChild(el);
  URL.revokeObjectURL(url);
}
