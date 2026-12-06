import type { MatchAnalysis } from './types';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'openai/gpt-oss-120b';

const SYSTEM_PROMPT = `You are an expert technical recruiter and career coach. Analyze a CV/resume against a target job description and return ONLY valid JSON (no markdown fences, no commentary) with exactly this shape:

{
  "match_score": <integer 0-100>,
  "matched_skills": ["skill", ...],
  "missing_keywords": ["keyword", ...],
  "rewritten_bullets": ["bullet", "bullet", "bullet"],
  "interview_questions": [{"question": "...", "answer_tip": "..."}, ...],
  "summary": "one short paragraph overall assessment"
}

Rules:
- match_score reflects how well the CV fits the job.
- matched_skills: skills/keywords from the job description clearly present in the CV (max 10, most important first).
- missing_keywords: important requirements missing or weakly evidenced in the CV (max 10).
- rewritten_bullets: exactly 3 rewritten, high-impact CV bullet points tailored to this job. Keep them truthful to the CV's content — reframe and emphasize, never invent experience. Use strong action verbs and quantify where the CV allows.
- interview_questions: exactly 3 questions likely asked for this exact role, each with a brief, actionable answer_tip tailored to the candidate's background.
- summary: 2-3 sentences, direct and honest.`;

export async function analyzeMatch(
  cvText: string,
  jobText: string,
  apiKey: string,
  signal: AbortSignal
): Promise<MatchAnalysis> {
  const res = await fetch(GROQ_URL, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.3,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `TARGET JOB DESCRIPTION:\n\n${jobText}\n\nCANDIDATE CV / RESUME:\n\n${cvText}`,
        },
      ],
      response_format: { type: 'json_object' },
    }),
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error?.message) message = body.error.message;
    } catch {
      // keep default message
    }
    if (res.status === 401) message = 'Invalid API key. Double-check your Groq key and try again.';
    if (res.status === 429) message = 'Rate limit reached on your Groq account. Wait a moment and retry.';
    throw new Error(message);
  }

  const data = await res.json();
  const content: string | undefined = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('The model returned an empty response. Please try again.');

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('Could not parse the analysis result. Please try again.');
  }

  return normalizeAnalysis(parsed);
}

function asStringArray(value: unknown, max = 10): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v): v is string => typeof v === 'string')
    .map((v) => v.trim())
    .filter(Boolean)
    .slice(0, max);
}

function normalizeAnalysis(raw: unknown): MatchAnalysis {
  const obj = (raw ?? {}) as Record<string, unknown>;
  const scoreRaw = Number(obj.match_score);
  const matchScore = Number.isFinite(scoreRaw) ? Math.min(100, Math.max(0, Math.round(scoreRaw))) : 0;

  const questionsRaw = Array.isArray(obj.interview_questions) ? obj.interview_questions : [];
  const interviewQuestions = questionsRaw
    .map((q: unknown) => {
      const item = (q ?? {}) as Record<string, unknown>;
      return {
        question: typeof item.question === 'string' ? item.question.trim() : '',
        answer_tip: typeof item.answer_tip === 'string' ? item.answer_tip.trim() : '',
      };
    })
    .filter((q) => q.question)
    .slice(0, 3);

  const bullets = asStringArray(obj.rewritten_bullets, 3);

  return {
    match_score: matchScore,
    matched_skills: asStringArray(obj.matched_skills),
    missing_keywords: asStringArray(obj.missing_keywords),
    rewritten_bullets: bullets,
    interview_questions: interviewQuestions,
    summary: typeof obj.summary === 'string' ? obj.summary : undefined,
  };
}
