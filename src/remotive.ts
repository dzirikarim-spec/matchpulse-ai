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
  const topic = query.trim();
  const url = topic ? `/api/groq?q=${encodeURIComponent(topic)}` : '/api/groq';

  const res = await fetch(url, { signal });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Server error ${res.status}: ${errText.slice(0, 120)}`);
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
   url: ['https://', 'www.google.', 'com/search?ibp=htl;jobs&q=', encodeURIComponent(j.title || topic || 'Jobs')].join(''),
    location: j.location || 'Remote / Hybrid',
    category: j.category || 'General',
    job_type: j.job_type || 'Full-time',
  }));
}

export function stripHtml(html: string, max = 180): string {
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length > max ? `${text.slice(0, max).trimEnd()}...` : text;
}
