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

interface ArbeitnowJob {
  slug: string;
  company_name: string;
  title: string;
  description: string;
  remote: boolean;
  url: string;
  tags: string[];
  job_types: string[];
  location: string;
}

export function buildJobText(job: RemoteJob): string {
  const parts = [
    `${job.title} — ${job.company_name}`,
    job.location ? `Location: ${job.location}` : '',
    job.job_type ? `Type: ${job.job_type}` : '',
    '',
    job.description
      .replace(/<[^>]+>/g, ' ')
      .replace(/&[a-z]+;/gi, ' ')
      .replace(/[ \t]+/g, ' ')
      .trim(),
  ];
  return parts.filter((p, i) => p || i === 0).join('\n');
}

export async function searchRemoteJobs(query: string, signal: AbortSignal): Promise<RemoteJob[]> {
  const pages = Array.from({ length: 3 }, (_, i) => i + 1);
  const responses = await Promise.all(
    pages.map((page) =>
      fetch(`https://arbeitnow.com{page}`, { signal })
    )
  );

  const okResponses = responses.filter((r) => r.ok);
  if (okResponses.length === 0) {
    throw new Error('Could not load live jobs right now. Try again in a moment.');
  }

  const payloads = await Promise.all(okResponses.map((r) => r.json()));
  const rawJobs: ArbeitnowJob[] = payloads.flatMap((p) => (Array.isArray(p.data) ? p.data : []));

  const q = query.trim().toLowerCase();
  const filtered = q
    ? rawJobs.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company_name.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q) ||
          (Array.isArray(j.tags) && j.tags.some((t) => t.toLowerCase().includes(q))) ||
          j.description.toLowerCase().includes(q)
      )
    : rawJobs;

  return filtered.map((j, idx) => ({
    id: idx + 1,
    title: j.title,
    company_name: j.company_name,
    description: j.description,
    url: j.url,
    location: j.remote ? `Remote (${j.location})` : j.location,
    category: Array.isArray(j.tags) && j.tags.length > 0 ? j.tags[0] : 'General',
    job_type: Array.isArray(j.job_types) && j.job_types.length > 0 ? j.job_types[0] : 'Full-time',
  }));
}

export function stripHtml(html: string, max = 180): string {
  const text = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? `${text.slice(0, max).trimEnd()}...` : text;
}
