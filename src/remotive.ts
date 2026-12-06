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

export async function searchRemoteJobs(query: string, signal: AbortSignal): Promise<RemoteJob[]> {
  const apiKey = (import.meta.env.VITE_GROQ_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('Missing VITE_GROQ_API_KEY in Vercel Environment Variables.');
  }

  const topic = query.trim() || 'trending remote jobs across marketing, data, business, and tech';

  const res = await fetch('https://groq.com', {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'openai/gpt-oss-120b',
      temperature: 0.8,
      messages: [
        {
          role: 'system',
          content:
            'Return ONLY a valid JSON object with a "jobs" array of 15 realistic, diverse job postings matching the search query. Each item must include: "title" (string), "company_name" (string), "location" (string), "job_type" (string), "category" (string), and "description" (string, 3-4 detailed sentences with responsibilities and required skills). Output raw JSON only.',
        },
        {
          role: 'user',
          content: `Generate 15 realistic job postings matching: "${topic}"`,
        },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`Job search error (${res.status}). Check your Groq API key in Vercel.`);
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
