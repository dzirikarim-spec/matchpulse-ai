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
      .replace(/&#x27;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, '&')
      .replace(/&[a-z#0-9]+;/gi, ' ')
      .replace(/[ \t]+/g, ' ')
      .trim(),
  ];
  return parts.filter((p, i) => p || i === 0).join('\n');
}

export async function searchRemoteJobs(query: string, signal: AbortSignal): Promise<RemoteJob[]> {
  const q = query.trim();
  const searchTerm = q ? `${q} hiring` : 'hiring remote';
  const url = `https://algolia.com{encodeURIComponent(
    searchTerm
  )}&tags=comment&hitsPerPage=50`;

  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`Search error (${res.status}). Please try again.`);
  }

  const data = await res.json();
  const hits = Array.isArray(data.hits) ? data.hits : [];

  return hits
    .filter((h: any) => typeof h.comment_text === 'string' && h.comment_text.length > 100)
    .map((h: any, idx: number) => {
      const raw: string = h.comment_text;
      const plain = raw
        .replace(/<[^>]+>/g, ' ')
        .replace(/&#x27;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&')
        .replace(/\s+/g, ' ')
        .trim();
      const parts = plain.split('|').map((s: string) => s.trim());
      const company = parts[0] && parts[0].length < 45 ? parts[0] : 'Tech / Growth Company';
      const roleTitle =
        parts[1] && parts[1].length < 70
          ? parts[1]
          : plain.slice(0, 65) + (plain.length > 65 ? '...' : '');

      return {
        id: Number(h.objectID) || idx + 1,
        title: roleTitle,
        company_name: company,
        description: plain,
        url: `https://ycombinator.com{h.objectID}`,
        location: parts[2] && parts[2].length < 40 ? parts[2] : 'Remote / Global',
        category: q || 'Hiring',
        job_type: 'Full-time',
      };
    });
}

export function stripHtml(html: string, max = 180): string {
  const text = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? `${text.slice(0, max).trimEnd()}...` : text;
}
