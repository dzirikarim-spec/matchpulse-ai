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

interface RemotiveResponse {
  jobs: {
    id: number;
    title: string;
    company_name: string;
    description: string;
    url: string;
    candidate_required_location?: string;
    category?: string;
    job_type?: string;
  }[];
}

export function buildJobText(job: RemoteJob): string {
  const parts = [
    `${job.title} — ${job.company_name}`,
    job.location ? `Location: ${job.location}` : '',
    job.job_type ? `Type: ${job.job_type}` : '',
    '',
    job.description.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/gi, ' ').replace(/[ \t]+/g, ' ').trim(),
  ];
  return parts.filter((p, i) => p || i === 0).join('\n');
}

export async function searchRemoteJobs(query: string, signal: AbortSignal): Promise<RemoteJob[]> {
  const params = new URLSearchParams({ limit: '25' });
  if (query.trim()) params.set('search', query.trim());

  const res = await fetch(`https://remotive.com/api/remote-jobs?${params.toString()}`, { signal });
  if (!res.ok) {
    throw new Error(`Could not load jobs from Remotive (${res.status}). Try again in a moment.`);
  }
  const data: RemotiveResponse = await res.json();
  if (!Array.isArray(data.jobs)) {
    throw new Error('Unexpected response from the Remotive job board. Try again in a moment.');
  }
  return data.jobs.map((j) => ({
    id: j.id,
    title: j.title,
    company_name: j.company_name,
    description: j.description,
    url: j.url,
    location: j.candidate_required_location,
    category: j.category,
    job_type: j.job_type,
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
