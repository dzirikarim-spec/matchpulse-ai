export interface RemoteJob {
  id: number;
  title: string;
  company_name: string;
  description: string;
  url: string;
  location?: string;
  category?: string;
  job_type?: string;
}

export function buildJobText(job: RemoteJob): string {
  const parts = [
    `${job.title} — ${job.company_name}`,
    job.location ? `Location: ${job.location}` : '',
    job.job_type ? `Type: ${job.job_type}` : '',
    '',
    job.description.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
  ];
  return parts.filter((p, i) => p || i === 0).join('\n');
}

function getGroqKey(): string {
  const envKey = (import.meta.env.VITE_GROQ_API_KEY || '').trim();
  if (envKey) return envKey;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      const val = k ? (localStorage.getItem(k) || '').trim() : '';
      if (val.startsWith('gsk_')) return val;
    }
  } catch {}
  return '';
}

export async function searchRemoteJobs(query: string, signal: AbortSignal): Promise<RemoteJob[]> {
  const apiKey = getGroqKey();
  if (!apiKey) {
    throw new Error('No Groq API key found. Enter your gsk_ key on the main page or add VITE_GROQ_API_KEY in Vercel.');
  }

  const topic = query.trim() || 'marketing, data analysis, banking, business, and tech';

  let res: Response;
  try {
    res = await fetch('https://groq.com', {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        temperature: 0.7,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Output ONLY a JSON object with a "jobs" array of 15 realistic job postings matching the user search query. Each item must have: "title", "company_name", "location", "job_type", "category", and "description" (3-4 detailed sentences with responsibilities and required skills).',
          },
          {
            role: 'user',
            content: `Generate 15 realistic job postings for: "${topic}"`,
          },
        ],
      }),
    });
  } catch (err: any) {
    throw new Error(`Network blocked reaching Groq (${err?.message || 'Failed to fetch'}). Check VPN/ad-blocker.`);
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Groq API error ${res.status}: ${errText.slice(0, 120)}`);
  }

  const data = await res.json();
  const rawContent: string = data.choices?.[0]?.message?.content || '{}';
  const cleaned = rawContent.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(cleaned);
  const list = Array.isArray(parsed.jobs) ? parsed.jobs : [];

  return list.map((j: any, idx: number) => ({
    id: Date.now() + idx,
    title: j.title || 'Specialist Role',
    company_name: j.company_name || 'Global Company',
    description: j.description || '',
    url: `https://linkedin.com{encodeURIComponent(j.title || topic)}`,
    location: j.location || 'Remote / Hybrid',
    category: j.category || 'General',
    job_type: j.job_type || 'Full-time',
  }));
}

export function stripHtml(html: string, max = 180): string {
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length > max ? `${text.slice(0, max).trimEnd()}...` : text;
}
