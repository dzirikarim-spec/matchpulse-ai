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
  const q = query.trim();
  const combined: RemoteJob[] = [];

  // 1. Fetch real corporate & startup jobs from The Muse (CORS-enabled, no API key)
  const musePages = Array.from({ length: q ? 4 : 2 }, (_, i) => i + 1);
  const museResults = await Promise.allSettled(
    musePages.map((page) =>
      fetch(`https://themuse.com{page}`, { signal }).then((r) =>
        r.ok ? r.json() : null
      )
    )
  );

  const qLower = q.toLowerCase();
  for (const res of museResults) {
    if (res.status === 'fulfilled' && res.value && Array.isArray(res.value.results)) {
      for (const j of res.value.results) {
        const title: string = j.name || 'Untitled Role';
        const company: string = j.company?.name || 'Company';
        const desc: string = j.contents || '';
        const loc: string =
          Array.isArray(j.locations) && j.locations[0] ? j.locations[0].name : 'Flexible / Remote';
        const cat: string =
          Array.isArray(j.categories) && j.categories[0] ? j.categories[0].name : 'General';

        const matches =
          !qLower ||
          title.toLowerCase().includes(qLower) ||
          company.toLowerCase().includes(qLower) ||
          cat.toLowerCase().includes(qLower) ||
          desc.toLowerCase().includes(qLower);

        if (matches && !combined.some((c) => c.id === j.id)) {
          combined.push({
            id: Number(j.id) || Math.floor(Math.random() * 1000000),
            title,
            company_name: company,
            description: desc,
            url: j.refs?.landing_page || 'https://themuse.com',
            location: loc,
            category: cat,
            job_type: Array.isArray(j.levels) && j.levels[0] ? j.levels[0].name : 'Full-time',
          });
        }
      }
    }
  }

  // 2. Also fetch live startup/tech/marketing jobs from Hacker News Who's Hiring (Algolia API)
  try {
    const hnQuery = q ? `${q} hiring` : 'hiring remote';
    const hnRes = await fetch(
      `https://algolia.com{encodeURIComponent(hnQuery)}&tags=comment&hitsPerPage=30`,
      { signal }
    );
    if (hnRes.ok) {
      const hnData = await hnRes.json();
      if (Array.isArray(hnData.hits)) {
        for (let i = 0; i < hnData.hits.length; i++) {
          const h = hnData.hits[i];
          const text: string = h.comment_text || '';
          if (text.length > 120) {
            const cleanFirst = text.replace(/<[^>]+>/g, ' ').split('|')[0].slice(0, 65).trim();
            combined.push({
              id: 800000 + i,
              title: cleanFirst || `${q || 'Remote'} Role`,
              company_name: 'Startup / YC Hiring',
              description: text,
              url: `https://ycombinator.com{h.objectID}`,
              location: 'Remote / Global',
              category: 'Startup',
              job_type: 'Full-time',
            });
          }
        }
      }
    }
  } catch {
    // Ignore HN error if Muse already succeeded
  }

  return combined;
}

export function stripHtml(html: string, max = 180): string {
  const text = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? `${text.slice(0, max).trimEnd()}...` : text;
}
