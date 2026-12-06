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

interface JobicyJob {
  id: number;
  url: string;
  jobTitle: string;
  companyName: string;
  jobIndustry: string[];
  jobType: string[];
  jobGeo: string;
  jobExcerpt: string;
  jobDescription: string;
}

export function buildJobText(job: RemoteJob): string {
  const parts = [
    `${job.title} — ${job.company_name}`,
    job.location ? `Location: ${job.location}` : '',
    job.job_type ? `Type: ${job.job_type}` : '',
    '',
    job.description
      .replace(/<[^>]+>/g, ' ')
      .replace(/&[a-z#0-9]+;/gi, ' ')
      .replace(/[ \t]+/g, ' ')
      .trim(),
  ];
  return parts.filter((p, i) => p || i === 0).join('\n');
}

export async function searchRemoteJobs(query: string, signal: AbortSignal): Promise<RemoteJob[]> {
  const params = new URLSearchParams({ count: '50' });
  if (query.trim()) {
    params.set('tag', query.trim());
  }

  const res = await fetch(`https://jobicy.com{params.toString()}`, { signal });
  if (!res.ok) {
    throw new Error(`Could not load live jobs (${res.status}). Try again in a moment.`);
  }

  const data = await res.json();
  const jobs: JobicyJob[] = Array.isArray(data.jobs) ? data.jobs : [];

  return jobs.map((j) => ({
    id: j.id,
    title: j.jobTitle,
    company_name: j.companyName,
    description: j.jobDescription || j.jobExcerpt || '',
    url: j.url,
    location: j.jobGeo || 'Remote',
    category: Array.isArray(j.jobIndustry) && j.jobIndustry.length > 0 ? j.jobIndustry[0] : 'Remote',
    job_type: Array.isArray(j.jobType) && j.jobType.length > 0 ? j.jobType[0] : 'Full-time',
  }));
}

export function stripHtml(html: string, max = 180): string {
  const text = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? `${text.slice(0, max).trimEnd()}...` : text;
}
