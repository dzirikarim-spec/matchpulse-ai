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
    job.description
      .replace(/<[^>]+>/g, ' ')
      .replace(/&[a-z#0-9]+;/gi, ' ')
      .replace(/[ \t]+/g, ' ')
      .trim(),
  ];
  return parts.filter((p, i) => p || i === 0).join('\n');
}

export async function searchRemoteJobs(query: string, signal: AbortSignal): Promise<RemoteJob[]> {
  const offsets = Array.from({ length: 4 }, (_, i) => i * 50);
  const responses = await Promise.allSettled(
    offsets.map((offset) =>
      fetch(`https://himalayas.app{offset}`, { signal }).then((r) =>
        r.ok ? r.json() : null
      )
    )
  );

  const allJobs: any[] = [];
  for (const res of responses) {
    if (res.status === 'fulfilled' && res.value && Array.isArray(res.value.jobs)) {
      allJobs.push(...res.value.jobs);
    }
  }

  const q = query.trim().toLowerCase();
  const filtered = q
    ? allJobs.filter((j) => {
        const hay = `${j.title || ''} ${j.companyName || ''} ${j.excerpt || ''} ${
          Array.isArray(j.categories) ? j.categories.join(' ') : ''
        }`.toLowerCase();
        return hay.includes(q);
      })
    : allJobs;

  return filtered.map((j, idx) => ({
    id: idx + 1,
    title: j.title || 'Untitled Role',
    company_name: j.companyName || 'Company',
    description: j.description || j.excerpt || '',
    url: j.applicationLink || j.guid || 'https://himalayas.app',
    location:
      Array.isArray(j.locationRestrictions) && j.locationRestrictions.length > 0
        ? j.locationRestrictions.join(', ')
        : 'Remote (Worldwide)',
    category: Array.isArray(j.categories) && j.categories[0] ? j.categories[0] : 'Remote',
    job_type: j.employmentType || 'Full-time',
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
